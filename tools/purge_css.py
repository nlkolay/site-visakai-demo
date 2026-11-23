import os, pathlib
# Reports or removes CSS rules whose selectors only use classes that appear nowhere in the built pages or scripts.
# Usage: purge_css.py [--write]   (reads src/css/*.css, dist/**/*.html, preview/pages/*.js, src/js/*.js)
import re, glob, sys, json
ROOT = str(pathlib.Path(__file__).resolve().parents[1])
known = set()
for f in glob.glob(ROOT + '/dist/**/*.html', recursive=True) + glob.glob(ROOT + '/preview/pages/*.js'):
    h = open(f, encoding='utf-8').read()
    for m in re.finditer(r'class=\\?"([^"\\]*)', h):
        known.update(m.group(1).split())
for f in glob.glob(ROOT + '/src/js/*.js') + [ROOT + '/src/views.mjs', ROOT + '/src/pv.mjs']:
    js = open(f, encoding='utf-8').read()
    known.update(re.findall(r'[A-Za-z][A-Za-z0-9_-]*', js))   # generous: any identifier-like token in scripts
def split_top(css):
    """yield (prelude, body) for top-level blocks"""
    i, n = 0, len(css); out = []
    while i < n:
        j = css.find('{', i)
        if j < 0: out.append((css[i:], None)); break
        depth, k = 1, j + 1
        while k < n and depth:
            if css[k] == '{': depth += 1
            elif css[k] == '}': depth -= 1
            k += 1
        out.append((css[i:j], css[j + 1:k - 1])); i = k
    return out
def keep_selector(sel):
    classes = re.findall(r'\.([A-Za-z_][A-Za-z0-9_-]*)', re.sub(r':(?:not|is|where|has)\([^)]*\)', '', sel))
    return all(c in known for c in classes)
removed = []
def prune(css):
    res = []
    for pre, body in split_top(css):
        if body is None: res.append(pre); continue
        p = pre.strip()
        if p.startswith('@media') or p.startswith('@supports') or p.startswith('@container'):
            inner = prune(body)
            if inner.strip(): res.append(pre + '{' + inner + '}')
            continue
        if p.startswith('@'):
            res.append(pre + '{' + body + '}'); continue
        comments = ''.join(re.findall(r'/\*.*?\*/', pre, re.S))
        selt = re.sub(r'/\*.*?\*/', '', pre, flags=re.S).strip()
        sels = [x for x in re.split(r',(?![^()]*\))', selt)]
        kept = [x for x in sels if keep_selector(x)]
        if not kept: removed.append(selt[:90]); res.append(comments and '\n' + comments + '\n'); continue
        if len(kept) < len(sels): res.append((comments and '\n' + comments + '\n') + ','.join(k.strip() for k in kept) + '{' + body + '}')
        else: res.append(pre + '{' + body + '}')
    return ''.join(res)
tot0 = tot1 = 0
for f in sorted(glob.glob(ROOT + '/src/css/*.css')):
    css = open(f, encoding='utf-8').read(); tot0 += len(css)
    new = prune(css); tot1 += len(new)
    if '--write' in sys.argv and new != css: open(f, 'w', encoding='utf-8').write(new)
print('bytes', tot0, '->', tot1, 'rules removed', len(removed))
for r in removed[:400]:
    try: print('  -', r)
    except BrokenPipeError: break
