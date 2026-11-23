import os, pathlib
# Layout audit: horizontal overflow, text leaving its box, text over text. Usage: layout.py LANG W1,W2 [views] [theme]
import sys, json, threading, http.server, functools, socketserver
from playwright.sync_api import sync_playwright
ROOT = str(pathlib.Path(__file__).resolve().parents[1] / 'single')
lang = sys.argv[1]; widths = [int(x) for x in sys.argv[2].split(',')]
views = sys.argv[3].split(',') if len(sys.argv) > 3 and sys.argv[3] else ['home','cybersecurity','security-services','soc-platform','soc','national-soc','post-quantum','unmanned-systems','data-centers','services','projects','company','contact','legal','404']
theme = sys.argv[4] if len(sys.argv) > 4 else 'dark'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(Q, directory=ROOT)); PORT = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
AUDIT = r'''() => {
  const out = {over: [], clip: [], hit: []};
  const W = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth > W + 1) out.over.push('page ' + document.documentElement.scrollWidth);
  const skip = el => el.closest('.sr,[hidden],.mq,.bgx,.scene,[aria-hidden=true] .cc,.skip,.mega,.mnav,.lang-menu,noscript,script,style,.hp,svg') || (el.closest('details:not([open])') && !el.closest('summary'));
  const scroller = el => { for (let q = el.parentElement; q && q !== document.body; q = q.parentElement) { const cs = getComputedStyle(q); if (cs.overflowX === 'auto' || cs.overflowX === 'scroll') return q; } return null; };
  const vis = el => { for (let q = el; q && q !== document.body; q = q.parentElement) { const cs = getComputedStyle(q); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.05) return false; } return true; };
  const isBox = el => { const cs = getComputedStyle(el); if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') return true; if (parseFloat(cs.borderTopWidth) + parseFloat(cs.borderLeftWidth) > 0 && cs.borderStyle !== 'none') return true; const bg = cs.backgroundColor; if (bg && bg !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(bg)) return true; return false; };
  const name = el => el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
  const boxes = []; const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n; while ((n = walker.nextNode())) {
    if (!n.nodeValue.trim()) continue; const el = n.parentElement; if (!el || skip(el) || !vis(el)) continue;
    const r = document.createRange(); r.selectNodeContents(n);
    const raw = [...r.getClientRects()].filter(b => b.width > 1 && b.height > 1);
    const pa = el.closest('*'); const eb = el.getBoundingClientRect();
    let list = raw;
    if (raw.length > 1 || raw.some(b => b.right > eb.right + 1)) {
      list = []; const txt = n.nodeValue; const re = /\S+/g; let m;
      while ((m = re.exec(txt))) { const wr = document.createRange(); wr.setStart(n, m.index); wr.setEnd(n, m.index + m[0].length); for (const b of wr.getClientRects()) if (b.width > 1 && b.height > 1) list.push(b); }
    }
    for (const b of list) boxes.push({b, el, t: n.nodeValue.trim().slice(0, 40)});
  }
  for (const x of boxes) {
    if (getComputedStyle(x.el).textOverflow === 'ellipsis') continue;
    const sc = scroller(x.el); if (sc) { const sb = sc.getBoundingClientRect(); if (x.b.top < sb.bottom && x.b.bottom > sb.top && (x.b.right <= sb.right + 1 && x.b.left >= sb.left - 1)) {} continue; }
    if (x.b.right > W + 1 || x.b.left < -1) { out.clip.push('viewport ' + name(x.el) + ' "' + x.t + '" ' + Math.round(x.b.left) + '..' + Math.round(x.b.right)); continue; }
    let a = x.el; while (a && a !== document.body && !isBox(a)) a = a.parentElement;
    if (a && a !== document.body && getComputedStyle(a).textOverflow !== 'ellipsis' && getComputedStyle(x.el).textOverflow !== 'ellipsis') { const ab = a.getBoundingClientRect(); const cs = getComputedStyle(a);
      if (x.b.right > ab.right + 1.5 || x.b.left < ab.left - 1.5 || ((cs.overflowY === 'visible') && (x.b.bottom > ab.bottom + 2 || x.b.top < ab.top - 2))) out.clip.push(name(x.el) + ' in ' + name(a) + ' "' + x.t + '"'); }
  }
  const cell = 120, grid = {};
  boxes.forEach((x, i) => { for (let gx = Math.floor(x.b.left / cell); gx <= Math.floor(x.b.right / cell); gx++) for (let gy = Math.floor((x.b.top + scrollY) / cell); gy <= Math.floor((x.b.bottom + scrollY) / cell); gy++) (grid[gx + ',' + gy] = grid[gx + ',' + gy] || []).push(i); });
  const seen = new Set();
  Object.values(grid).forEach(list => { for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const A = boxes[list[i]], B = boxes[list[j]]; if (A.el === B.el) continue; const key = list[i] + ':' + list[j]; if (seen.has(key)) continue; seen.add(key);
    const w = Math.min(A.b.right, B.b.right) - Math.max(A.b.left, B.b.left), h = Math.min(A.b.bottom, B.b.bottom) - Math.max(A.b.top, B.b.top);
    if (w > 2 && h > 3) out.hit.push(name(A.el) + ' "' + A.t + '" x ' + name(B.el) + ' "' + B.t + '"');
  } });
  out.over = [...new Set(out.over)]; out.clip = [...new Set(out.clip)].slice(0, 12); out.hit = [...new Set(out.hit)].slice(0, 12);
  return out;
}'''
res = []
with sync_playwright() as p:
    b = p.chromium.launch( args=['--no-sandbox'])
    for w in widths:
        ctx = b.new_context(viewport={'width': w, 'height': 900 if w > 700 else 800}, color_scheme=theme, reduced_motion='reduce', is_mobile=w < 700, has_touch=w < 700)
        pg = ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(f'http://127.0.0.1:{PORT}/visakai-site.html#{lang}-home'); pg.wait_for_timeout(700)
        for v in views:
            errs.clear()
            pg.evaluate(f"location.hash='#{lang}-{v}'"); pg.wait_for_timeout(500)
            pg.evaluate("document.querySelectorAll('[data-r],.tl,.p-stairs').forEach(e=>e.classList.add('in'))"); pg.wait_for_timeout(250)
            r = pg.evaluate(AUDIT)
            bad = r['over'] or r['clip'] or r['hit'] or errs
            res.append({'v': v, 'w': w, **r, 'errs': errs[:3]} if bad else {'v': v, 'w': w, 'ok': True})
        ctx.close()
    b.close()
srv.shutdown()
for r in res:
    if r.get('ok'): continue
    print(json.dumps(r, ensure_ascii=False))
print('checked', len(res), 'bad', sum(1 for r in res if not r.get('ok')))
