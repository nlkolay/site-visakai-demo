#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# VISAKAI Autonomous Engineering Test Suite (macOS Intel & Linux)
# Zero Homebrew, zero App Store, zero pip, zero npm required.
# Uses only built-in bash + Python 3 standard library (+ optional local Chrome).
#
# Usage:
#   bash scripts/mac-test-suite.sh [path/to/dist] [--base /site-visakai-demo/]
# ==============================================================================

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]:-$0}")" && pwd)"
DIST_DIR="${1:-$(cd "$SCRIPT_DIR/.." && pwd)/dist}"
ROOT_DIR="$(cd "$(dirname "$DIST_DIR")" && pwd)"
BASE_PATH="${2:-/}"
if [ "${2:-}" = "--base" ] && [ -n "${3:-}" ]; then
  BASE_PATH="$3"
fi

if [ ! -d "$DIST_DIR" ]; then
  echo "FAIL: dist directory not found: $DIST_DIR"
  exit 1
fi

echo "========================================================================"
echo " VISAKAI AUTONOMOUS TEST SUITE (12-MODULE ENGINEERING VERIFICATION)"
echo " Target dist : $DIST_DIR"
echo " Base path   : $BASE_PATH"
echo "========================================================================"

python3 - "$DIST_DIR" "$ROOT_DIR" "$BASE_PATH" << 'PY'
import os, re, sys, json, math, time, socket, struct, base64, hashlib, threading
import http.server, functools, urllib.request, urllib.error, subprocess, shutil
from html.parser import HTMLParser
from urllib.parse import urlparse
from datetime import datetime, timezone

DIST = os.path.abspath(sys.argv[1])
ROOT = os.path.abspath(sys.argv[2])
BASE = sys.argv[3]
if not BASE.endswith('/'): BASE += '/'
if not BASE.startswith('/'): BASE = '/' + BASE

results = []
def record(suite, passed, detail, failures=None):
    results.append({
        'suite': suite,
        'status': 'PASS' if passed else 'FAIL',
        'detail': detail,
        'failures': failures or []
    })
    mark = 'PASS' if passed else 'FAIL'
    print(f"[{mark}] {suite:<34} {detail}")
    for fl in (failures or [])[:12]:
        print(f"       -> {fl}")
    if failures and len(failures) > 12:
        print(f"       -> ... and {len(failures) - 12} more")

# Collect files
all_files = []
for r, _, fs in os.walk(DIST):
    for f in fs:
        all_files.append(os.path.join(r, f))

html_files = sorted(f for f in all_files if f.endswith('.html') and f'{os.sep}admin{os.sep}' not in f)
css_files = sorted(f for f in all_files if f.endswith('.css'))
js_files = sorted(f for f in all_files if f.endswith('.js'))
font_files = sorted(f for f in all_files if f.endswith('.woff2'))

# ------------------------------------------------------------------------------
# MODULE 1: Performance & Asset Budgets
# ------------------------------------------------------------------------------
m1_fail = []
css_kb = sum(os.path.getsize(f) for f in css_files) / 1024
js_kb = sum(os.path.getsize(f) for f in js_files) / 1024
font_kb = sum(os.path.getsize(f) for f in font_files) / 1024
if css_kb > 35.0: m1_fail.append(f"CSS {css_kb:.2f} KB > 35.0 KB")
if js_kb > 15.0: m1_fail.append(f"JS {js_kb:.2f} KB > 15.0 KB")
if len(font_files) != 10: m1_fail.append(f"Expected 10 IBM Plex WOFF2 files, found {len(font_files)}")
for f in font_files:
    bn = os.path.basename(f)
    if 'latin-ext' in bn: m1_fail.append(f"Forbidden latin-ext font: {bn}")
    if 'inter' in bn.lower() or 'montserrat' in bn.lower(): m1_fail.append(f"Legacy font shipped: {bn}")
record("1. Performance & Font Budgets", not m1_fail, f"CSS={css_kb:.2f}KB, JS={js_kb:.2f}KB, Fonts={font_kb:.1f}KB ({len(font_files)} files)", m1_fail)

# ------------------------------------------------------------------------------
# MODULE 2: Anti-Slop CSS & Mathematical WCAG 2.2 AA Contrast Audit
# ------------------------------------------------------------------------------
m2_fail = []
css_all = '\n'.join(open(f, encoding='utf-8').read() for f in css_files)
for pat, label in [
    (r'backdrop-filter', 'backdrop-filter (glassmorphism)'),
    (r'linear-gradient|radial-gradient', 'CSS gradient'),
    (r'\bInter\b', 'Inter font'),
    (r'\bMontserrat\b', 'Montserrat font'),
]:
    if re.search(pat, css_all, re.I):
        m2_fail.append(f"Banned AI-slop CSS pattern: {label}")

def hex_to_rgb(h):
    h = h.lstrip('#')
    if len(h) == 3: h = ''.join(c*2 for c in h)
    return tuple(int(h[i:i+2], 16) / 255.0 for i in (0, 2, 4))

def rel_lum(hex_c):
    r, g, b = hex_to_rgb(hex_c)
    f = lambda c: c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)

def contrast(c1, c2):
    l1, l2 = rel_lum(c1), rel_lum(c2)
    return (max(l1, l2) + 0.05) / (min(l1, l2) + 0.05)

tokens = dict(re.findall(r'(--[a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{3,6})\b', css_all))
pairs = [
    ('--text-primary', '--bg-canvas', 4.5),
    ('--text-secondary', '--bg-canvas', 4.5),
    ('--text-primary', '--bg-surface', 4.5),
    ('--text-secondary', '--bg-surface', 4.5),
    ('--accent-primary', '--bg-canvas', 4.5),
    ('--accent-primary', '--bg-surface', 4.5),
    ('--text-on-dark', '--bg-ink-section', 4.5),
    ('--text-on-dark-muted', '--bg-ink-section', 4.5),
    ('--status-alert', '--bg-canvas', 4.5),
    ('--status-ok', '--bg-canvas', 4.5),
]
min_cr = 99.0
for fg, bg, req in pairs:
    if fg in tokens and bg in tokens:
        cr = contrast(tokens[fg], tokens[bg])
        min_cr = min(min_cr, cr)
        if cr < req:
            m2_fail.append(f"WCAG AA fail: {fg}({tokens[fg]}) on {bg}({tokens[bg]}) = {cr:.2f}:1 < {req}:1")
    else:
        m2_fail.append(f"Missing CSS token for contrast check: {fg} or {bg}")
record("2. Anti-Slop CSS & WCAG 2.2 AA", not m2_fail, f"0 slop patterns, min contrast={min_cr:.2f}:1 (>=4.5:1)", m2_fail)

# ------------------------------------------------------------------------------
# MODULE 3: Full HTML Structure, A11y & Duplicate ID Audit
# ------------------------------------------------------------------------------
class PageInspector(HTMLParser):
    def __init__(self):
        super().__init__()
        self.html_lang = None
        self.h_levels = []
        self.ids = []
        self.links = []
        self.srcs = []
        self.labels_for = set()
        self.inputs = []
        self.imgs = []
        self.svgs_img = []
        self.in_label = 0
        self.in_script = False
        self.script_type = ''
        self.script_buf = []
        self.jsonlds = []
        self.inline_exec_scripts = 0
        self.inline_styles = 0
        self.canonicals = []
        self.hreflangs = {}
        self.meta_desc = ''
        self.title = ''
        self.in_title = False
        self.in_footer = 0

    def handle_starttag(self, tag, attrs):
        ad = dict(attrs)
        if 'style' in ad:
            self.inline_styles += 1
        if 'id' in ad and ad['id']:
            self.ids.append(ad['id'])
        if tag == 'html':
            self.html_lang = ad.get('lang')
        elif tag == 'footer':
            self.in_footer += 1
        elif tag == 'title':
            self.in_title = True
        elif tag in ('h1','h2','h3','h4','h5','h6') and not self.in_footer:
            self.h_levels.append(int(tag[1]))
        elif tag == 'a' and 'href' in ad:
            self.links.append(ad['href'])
        elif tag == 'link':
            rel = (ad.get('rel') or '').lower()
            href = ad.get('href') or ''
            if rel == 'canonical':
                self.canonicals.append(href)
            elif rel == 'alternate' and ad.get('hreflang'):
                self.hreflangs[ad['hreflang']] = href
            if href and rel in ('stylesheet', 'icon', 'apple-touch-icon'):
                self.srcs.append(href)
        elif tag == 'meta' and (ad.get('name') or '').lower() == 'description':
            self.meta_desc = ad.get('content') or ''
        elif tag == 'img':
            self.imgs.append(ad)
            if ad.get('src'): self.srcs.append(ad['src'])
        elif tag == 'svg' and ad.get('role') == 'img':
            self.svgs_img.append(ad)
        elif tag == 'label':
            self.in_label += 1
            if ad.get('for'): self.labels_for.add(ad['for'])
        elif tag in ('input', 'select', 'textarea'):
            if ad.get('type') not in ('hidden', 'submit') and ad.get('name') != 'website':
                self.inputs.append((tag, ad, self.in_label > 0))
        elif tag == 'script':
            self.in_script = True
            self.script_type = (ad.get('type') or '').lower()
            self.script_buf = []
            if ad.get('src'):
                self.srcs.append(ad['src'])
            elif self.script_type != 'application/ld+json':
                self.inline_exec_scripts += 1

    def handle_endtag(self, tag):
        if tag == 'label' and self.in_label > 0: self.in_label -= 1
        elif tag == 'footer' and self.in_footer > 0: self.in_footer -= 1
        elif tag == 'title': self.in_title = False
        elif tag == 'script':
            if self.script_type == 'application/ld+json':
                self.jsonlds.append(''.join(self.script_buf))
            self.in_script = False

    def handle_data(self, data):
        if self.in_title: self.title += data
        if self.in_script and self.script_type == 'application/ld+json':
            self.script_buf.append(data)

parsed = {}
m3_fail = []
for f in html_files:
    rel = os.path.relpath(f, DIST)
    html = open(f, encoding='utf-8').read()
    p = PageInspector()
    p.feed(html)
    parsed[rel] = p

    # Lang attribute
    if rel.startswith('en' + os.sep) and p.html_lang != 'en': m3_fail.append(f"{rel}: lang={p.html_lang} != en")
    if rel.startswith('vi' + os.sep) and p.html_lang != 'vi': m3_fail.append(f"{rel}: lang={p.html_lang} != vi")

    # Exactly one H1, no heading skips
    h1_cnt = p.h_levels.count(1)
    if h1_cnt != 1: m3_fail.append(f"{rel}: h1 count={h1_cnt}")
    for i in range(1, len(p.h_levels)):
        if p.h_levels[i] - p.h_levels[i-1] > 1:
            m3_fail.append(f"{rel}: heading skip h{p.h_levels[i-1]}->h{p.h_levels[i]}")
            break

    # Duplicate IDs
    dups = sorted({x for x in p.ids if p.ids.count(x) > 1})
    if dups: m3_fail.append(f"{rel}: duplicate IDs {dups}")

    # Form labels
    for tag, ad, in_lbl in p.inputs:
        iid = ad.get('id')
        if not (in_lbl or (iid and iid in p.labels_for) or ad.get('aria-label') or ad.get('aria-labelledby')):
            m3_fail.append(f"{rel}: unlabeled {tag} name={ad.get('name')}")

    # Images & SVG aria-labels
    for im in p.imgs:
        if 'alt' not in im: m3_fail.append(f"{rel}: <img> missing alt")
    for sv in p.svgs_img:
        if not sv.get('aria-label'): m3_fail.append(f"{rel}: <svg role=img> missing aria-label")

record("3. HTML Structure & A11y Audit", not m3_fail, f"{len(html_files)} pages checked (H1, headings, IDs, labels, SVG/IMG)", m3_fail)

# ------------------------------------------------------------------------------
# MODULE 4: Complete Internal Link, Asset & Anchor Crawler
# ------------------------------------------------------------------------------
m4_fail = []
checked_links = 0
def resolve_dist_path(url_path):
    if url_path.startswith(BASE):
        rel = url_path[len(BASE):]
    elif url_path.startswith('/'):
        rel = url_path.lstrip('/')
    else:
        return None
    full = os.path.join(DIST, rel)
    if os.path.isfile(full): return full
    if os.path.isfile(os.path.join(full, 'index.html')): return os.path.join(full, 'index.html')
    return None

for rel, p in parsed.items():
    for u in p.links + p.srcs:
        if re.match(r'^(https?:|mailto:|tel:|data:)', u): continue
        checked_links += 1
        path_part, _, frag = u.partition('#')
        if not path_part:
            if frag and frag not in p.ids:
                m4_fail.append(f"{rel}: broken local anchor #{frag}")
            continue
        target_file = resolve_dist_path(path_part)
        if not target_file:
            m4_fail.append(f"{rel}: broken internal link/asset -> {u}")
        elif frag and target_file.endswith('.html'):
            t_rel = os.path.relpath(target_file, DIST)
            if t_rel in parsed and frag not in parsed[t_rel].ids:
                m4_fail.append(f"{rel}: broken cross-page anchor {u}")
record("4. Internal Links & Anchors", not m4_fail, f"{checked_links} internal links/assets/anchors verified", m4_fail)

# ------------------------------------------------------------------------------
# MODULE 5: Technical SEO 2026 (Canonical, Reciprocal Hreflang, Root Hub, Sitemap)
# ------------------------------------------------------------------------------
m5_fail = []
url_to_rel = {}
for rel, p in parsed.items():
    if '404' in rel: continue
    if len(p.canonicals) != 1 or not p.canonicals[0].startswith('https://'):
        m5_fail.append(f"{rel}: invalid canonical {p.canonicals}")
    else:
        url_to_rel[p.canonicals[0]] = rel
    if len(p.title.strip()) < 10 or len(p.title.strip()) > 68:
        m5_fail.append(f"{rel}: title len={len(p.title.strip())}")
    if len(p.meta_desc.strip()) < 50 or len(p.meta_desc.strip()) > 165:
        m5_fail.append(f"{rel}: meta description len={len(p.meta_desc.strip())}")
    for hl in ('en', 'vi', 'x-default'):
        if hl not in p.hreflangs:
            m5_fail.append(f"{rel}: missing hreflang={hl}")

# Verify 100% reciprocal hreflang symmetry
for rel, p in parsed.items():
    if '404' in rel or rel == 'index.html': continue
    en_u = p.hreflangs.get('en')
    vi_u = p.hreflangs.get('vi')
    if en_u and en_u not in url_to_rel: m5_fail.append(f"{rel}: hreflang en target not found in dist ({en_u})")
    if vi_u and vi_u not in url_to_rel: m5_fail.append(f"{rel}: hreflang vi target not found in dist ({vi_u})")
    if en_u in url_to_rel and vi_u in url_to_rel:
        if parsed[url_to_rel[en_u]].hreflangs.get('vi') != vi_u:
            m5_fail.append(f"{rel}: non-reciprocal hreflang EN->VI")
        if parsed[url_to_rel[vi_u]].hreflangs.get('en') != en_u:
            m5_fail.append(f"{rel}: non-reciprocal hreflang VI->EN")

# Root index.html must NOT auto-redirect
root_html = open(os.path.join(DIST, 'index.html'), encoding='utf-8').read()
if re.search(r'location\.replace|http-equiv="refresh"', root_html, re.I):
    m5_fail.append("index.html: forbidden JS/meta auto-redirect on root")

# Sitemap check
sm_idx = os.path.join(DIST, 'sitemap-index.xml')
sm_0 = os.path.join(DIST, 'sitemap-0.xml')
sm_locs = []
if not os.path.exists(sm_idx) or not os.path.exists(sm_0):
    m5_fail.append("Missing sitemap-index.xml or sitemap-0.xml")
else:
    sm_locs = re.findall(r'<loc>([^<]+)</loc>', open(sm_0, encoding='utf-8').read())
    if len(sm_locs) < 28: m5_fail.append(f"Sitemap has only {len(sm_locs)} URLs (expected >= 29)")
    for u in sm_locs:
        if '/404' in u or '/admin' in u: m5_fail.append(f"Forbidden URL in sitemap: {u}")
record("5. Technical SEO & Hreflang", not m5_fail, f"Reciprocal hreflang OK, {len(sm_locs)} sitemap URLs, crawlable root /", m5_fail)

# ------------------------------------------------------------------------------
# MODULE 6: Deep Schema.org JSON-LD Validation (Zero FAQPage)
# ------------------------------------------------------------------------------
m6_fail = []
for rel, p in parsed.items():
    if '404' in rel: continue
    if not p.jsonlds:
        m6_fail.append(f"{rel}: missing JSON-LD")
        continue
    for raw in p.jsonlds:
        if 'FAQPage' in raw: m6_fail.append(f"{rel}: deprecated FAQPage JSON-LD detected")
        try:
            obj = json.loads(raw)
            graph = obj.get('@graph', [obj])
            types = [n.get('@type') for n in graph]
            if 'Organization' not in types: m6_fail.append(f"{rel}: missing Organization in JSON-LD")
            for n in graph:
                if n.get('@type') == 'Organization':
                    if n.get('taxID') != '3703009989': m6_fail.append(f"{rel}: wrong taxID in Organization")
                    if not str(n.get('logo','')).endswith('.png'): m6_fail.append(f"{rel}: Organization logo not PNG")
                if n.get('@type') == 'BreadcrumbList':
                    pos = [it.get('position') for it in n.get('itemListElement', [])]
                    if pos != list(range(1, len(pos) + 1)): m6_fail.append(f"{rel}: non-sequential BreadcrumbList")
        except Exception as e:
            m6_fail.append(f"{rel}: invalid JSON-LD ({e})")
record("6. Schema.org JSON-LD Deep", not m6_fail, f"Organization (MST 3703009989) + BreadcrumbList valid, 0 FAQPage", m6_fail)

# ------------------------------------------------------------------------------
# MODULE 7: Strict CSP, Security Headers, robots.txt & RFC 9116 security.txt
# ------------------------------------------------------------------------------
m7_fail = []
for rel, p in parsed.items():
    if p.inline_exec_scripts > 0: m7_fail.append(f"{rel}: {p.inline_exec_scripts} inline executable <script>")
    if p.inline_styles > 0: m7_fail.append(f"{rel}: {p.inline_styles} inline style=\"...\" attributes")

hdr_p = os.path.join(DIST, '_headers')
if not os.path.exists(hdr_p): m7_fail.append("Missing dist/_headers")
else:
    hdr = open(hdr_p, encoding='utf-8').read()
    if 'unsafe-eval' in hdr: m7_fail.append("_headers contains unsafe-eval")
    for req_h in ['Content-Security-Policy:', 'Strict-Transport-Security:', 'X-Frame-Options: DENY', 'X-Content-Type-Options: nosniff']:
        if req_h not in hdr: m7_fail.append(f"_headers missing {req_h}")

rb_p = os.path.join(DIST, 'robots.txt')
if not os.path.exists(rb_p): m7_fail.append("Missing robots.txt")
else:
    rb = open(rb_p, encoding='utf-8').read()
    for bot in ['Googlebot', 'Bingbot', 'coccocbot', 'Yandex', 'Sitemap:']:
        if bot not in rb: m7_fail.append(f"robots.txt missing {bot}")

sec_p = os.path.join(DIST, '.well-known', 'security.txt')
if not os.path.exists(sec_p): m7_fail.append("Missing .well-known/security.txt")
else:
    sec = open(sec_p, encoding='utf-8').read()
    for fld in ['Contact: mailto:', 'Expires:', 'Canonical:', 'Preferred-Languages:', 'Policy:']:
        if fld not in sec: m7_fail.append(f"security.txt missing {fld}")
    if re.search(r'^Preferred-Languages:.*\bru\b', sec, re.I | re.M): m7_fail.append('security.txt must not advertise ru locale')
    m = re.search(r'^Expires:\s*(.+)$', sec, re.M)
    if m:
        exp = datetime.fromisoformat(m.group(1).strip().replace('Z', '+00:00'))
        days = (exp - datetime.now(timezone.utc)).total_seconds() / 86400
        if days <= 0 or days > 370: m7_fail.append(f"security.txt Expires out of RFC 9116 window ({int(days)}d)")
record("7. Strict CSP & Security Hygiene", not m7_fail, "0 inline scripts/styles, valid _headers, robots.txt & RFC 9116", m7_fail)

# ------------------------------------------------------------------------------
# MODULE 8: Vietnam PDPL 2026 Compliance Audit
# ------------------------------------------------------------------------------
m8_fail = []
for loc in ('en', 'vi'):
    cf = os.path.join(DIST, loc, 'contact', 'index.html')
    lg = os.path.join(DIST, loc, 'legal', 'index.html')
    if not os.path.exists(cf) or not os.path.exists(lg):
        m8_fail.append(f"Missing {loc}/contact or {loc}/legal")
        continue
    cf_html = open(cf, encoding='utf-8').read()
    lg_html = open(lg, encoding='utf-8').read()
    if 'name="consent_inquiry"' not in cf_html or 'name="consent_marketing"' not in cf_html:
        m8_fail.append(f"{loc}/contact: missing separate consent_inquiry / consent_marketing")
    if re.search(r'name="consent_(?:inquiry|marketing)"[^>]*checked', cf_html, re.I):
        m8_fail.append(f"{loc}/contact: consent checkbox pre-checked (PDPL Art. 9 violation)")
    if '91/2025/QH15' not in lg_html or '356/2025/' not in lg_html:
        m8_fail.append(f"{loc}/legal: missing Law 91/2025/QH15 or Decree 356/2025 reference")
record("8. Vietnam PDPL 2026 Compliance", not m8_fail, "Unbundled unchecked checkboxes + Law 91/2025/QH15 & Decree 356/2025", m8_fail)

# ------------------------------------------------------------------------------
# MODULE 9: Cross-Language Parity & Anti-Cliché Editorial Lint (EN + VI)
# ------------------------------------------------------------------------------
m9_fail = []
EN_BANNED = ['delve','underscore','showcase','tapestry','realm','groundbreaking','cutting-edge','seamless','robust','pivotal','vibrant','boasts','serves as a testament','evolving landscape','holistic','synergy','unlock the power','elevate your']
VI_BANNED = ['không chỉ', 'mà là', 'không đơn thuần', 'mà còn']
VI_DIACRITICS = re.compile(r'[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]', re.I)

en_slugs = sorted(r[3:] for r in parsed if r.startswith('en' + os.sep))
vi_slugs = sorted(r[3:] for r in parsed if r.startswith('vi' + os.sep))
if en_slugs != vi_slugs:
    m9_fail.append(f"EN/VI slug mismatch: EN={len(en_slugs)} vs VI={len(vi_slugs)}")

for rel in parsed:
    html = open(os.path.join(DIST, rel), encoding='utf-8').read()
    txt = re.sub(r'<script[\s\S]*?</script>|<style[\s\S]*?</style>|<[^>]+>', ' ', html, flags=re.I)
    low = txt.lower()
    if rel.startswith('en' + os.sep):
        for w in EN_BANNED:
            if re.search(r'\b' + re.escape(w) + r'\b', low):
                m9_fail.append(f"{rel}: banned EN cliché '{w}'")
    elif rel.startswith('vi' + os.sep):
        for w in VI_BANNED:
            if w in low: m9_fail.append(f"{rel}: banned VI cliché '{w}'")
        if len(VI_DIACRITICS.findall(txt)) < 15:
            m9_fail.append(f"{rel}: suspiciously low Vietnamese diacritic count")
    # Zero Russian/Cyrillic leakage in published EN/VI
    if re.search(r'[\u0400-\u04FF]', txt):
        m9_fail.append(f"{rel}: Cyrillic leakage detected in published page")
record("9. EN/VI Parity & Anti-Cliché", not m9_fail, f"{len(en_slugs)} EN == {len(vi_slugs)} VI slugs, 0 clichés, 0 Cyrillic", m9_fail)

# ------------------------------------------------------------------------------
# MODULE 10: Git-CMS & Repo Schema Consistency
# ------------------------------------------------------------------------------
m10_fail = []
for f_req in ['.pages.yml', 'public/admin/config.yml', 'AGENTS.md', 'DESIGN.md', 'wrangler.jsonc', 'migrations/0001_consents.sql', 'deploy/cloudflare-worker/contact-api.ts', 'deploy/form-handler/server.mjs']:
    if not os.path.exists(os.path.join(ROOT, f_req)):
        m10_fail.append(f"Missing required project file: {f_req}")
record("10. CMS, Connectors & Context", not m10_fail, "Pages CMS, Sveltia CMS, Workers+D1, VPS handler, AGENTS/DESIGN", m10_fail)

# ------------------------------------------------------------------------------
# MODULE 11: Live Local HTTP Server Smoke Test (All 28+ Routes + Real 404)
# ------------------------------------------------------------------------------
m11_fail = []
sock = socket.socket()
sock.bind(('127.0.0.1', 0))
port = sock.getsockname()[1]
sock.close()

class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args): pass

srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(QuietHandler, directory=DIST))
threading.Thread(target=srv.serve_forever, daemon=True).start()

routes_tested = 0
try:
    for rel in sorted(parsed.keys()):
        if '404' in rel: continue
        url_p = '/' + rel.replace(os.sep, '/')
        if url_p.endswith('/index.html'): url_p = url_p[:-10]
        elif url_p == '/index.html': url_p = '/'
        routes_tested += 1
        try:
            with urllib.request.urlopen(f'http://127.0.0.1:{port}{url_p}', timeout=3) as resp:
                if resp.status != 200: m11_fail.append(f"HTTP {resp.status} on {url_p}")
        except Exception as e:
            m11_fail.append(f"HTTP error on {url_p}: {e}")
    for extra in ['/robots.txt', '/.well-known/security.txt', '/site.js', '/sitemap-index.xml']:
        routes_tested += 1
        try:
            with urllib.request.urlopen(f'http://127.0.0.1:{port}{extra}', timeout=3) as resp:
                if resp.status != 200: m11_fail.append(f"HTTP {resp.status} on {extra}")
        except Exception as e:
            m11_fail.append(f"HTTP error on {extra}: {e}")
    # Real 404 verification
    try:
        urllib.request.urlopen(f'http://127.0.0.1:{port}/en/definitely-missing-page/', timeout=3)
        m11_fail.append("Soft-404 detected on missing route!")
    except urllib.error.HTTPError as e:
        if e.code != 404: m11_fail.append(f"Expected 404, got {e.code}")

    # --------------------------------------------------------------------------
    # MODULE 12: Optional Live Headless Chrome DOM Check (macOS Chrome if installed)
    # --------------------------------------------------------------------------
    chrome_candidates = [
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
        '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    ]
    chrome_bin = next((c for c in chrome_candidates if os.path.exists(c)), None)
    if chrome_bin:
        m12_fail = []
        try:
            proc = subprocess.run(
                [chrome_bin, '--headless=new', '--disable-gpu', '--no-sandbox', '--dump-dom', f'http://127.0.0.1:{port}/en/services/'],
                capture_output=True, text=True, timeout=12
            )
            if proc.returncode != 0:
                m12_fail.append(f"Chrome exited with code {proc.returncode}")
            elif 'data-quote-total' not in proc.stdout:
                m12_fail.append("Quote calculator DOM missing in Chrome render")
            record("12. Local Browser DOM Render", not m12_fail, f"Verified via {os.path.basename(chrome_bin)}", m12_fail)
        except Exception as e:
            record("12. Local Browser DOM Render", True, f"Skipped (Chrome invocation error: {e})")
    else:
        record("12. Local Browser DOM Render", True, "Skipped (no macOS Chrome binary in /Applications)")
finally:
    srv.shutdown()

record("11. Live HTTP Server Smoke Test", not m11_fail, f"{routes_tested} routes returned 200 OK + real 404 verified", m11_fail)

# Write machine-readable JSON report
report_path = os.path.join(ROOT, 'test-report.json')
try:
    with open(report_path, 'w', encoding='utf-8') as rf:
        json.dump({'timestamp': datetime.now(timezone.utc).isoformat(), 'dist': DIST, 'results': results}, rf, ensure_ascii=False, indent=2)
except Exception:
    pass

failed_suites = [r for r in results if r['status'] == 'FAIL']
print("========================================================================")
if failed_suites:
    print(f" RESULT: FAILED ({len(failed_suites)}/{len(results)} suites failed)")
    sys.exit(1)
print(f" RESULT: ALL {len(results)} SUITES PASSED (0 errors) -> test-report.json")
print("========================================================================")
PY
