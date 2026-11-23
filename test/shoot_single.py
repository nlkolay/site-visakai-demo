import os, pathlib
import sys, json, threading, http.server, functools, socketserver
from playwright.sync_api import sync_playwright
ROOT=str(pathlib.Path(__file__).resolve().parents[1] / 'single'); PORT=8780
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
socketserver.TCPServer.allow_reuse_address=True
srv=socketserver.ThreadingTCPServer(('127.0.0.1',PORT),functools.partial(Q,directory=ROOT))
threading.Thread(target=srv.serve_forever,daemon=True).start()
views=sys.argv[1].split(','); combos=sys.argv[2].split(','); lang=sys.argv[3] if len(sys.argv)>3 else 'en'
rep=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox'])
    for c in combos:
        dev,th=c.split('-')
        ctx=b.new_context(viewport={'width':1440,'height':900} if dev=='d' else {'width':390,'height':844},device_scale_factor=1 if dev=='d' else 2,color_scheme=th,is_mobile=dev=='m',has_touch=dev=='m',locale='en-US')
        pg=ctx.new_page(); errs=[]
        pg.on('pageerror',lambda e: errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
        pg.goto(f'http://127.0.0.1:{PORT}/visakai-site.html',wait_until='load'); pg.wait_for_timeout(800)
        for v in views:
            errs.clear()
            pg.evaluate(f"location.hash='#{lang}-{v}'"); pg.wait_for_timeout(900)
            h=pg.evaluate('document.documentElement.scrollHeight'); y=0
            while y<h:
                pg.evaluate(f'window.scrollTo(0,{y})'); pg.wait_for_timeout(110); y+=500; h=pg.evaluate('document.documentElement.scrollHeight')
            pg.wait_for_timeout(1500); pg.evaluate('window.scrollTo(0,0)'); pg.wait_for_timeout(1200)
            info=pg.evaluate('''()=>{const W=document.documentElement.clientWidth;const over=[...document.querySelectorAll('main *')].filter(e=>{const r=e.getBoundingClientRect();if(!(r.width>0&&r.right>W+1))return false;let q=e.parentElement;while(q&&q!==document.body){const o=getComputedStyle(q);if(o.overflowX!=='visible'||o.overflow==='hidden')return false;q=q.parentElement}return true}).slice(0,6).map(e=>e.tagName+'.'+(e.className.baseVal??e.className)+':'+Math.round(e.getBoundingClientRect().right));
const hidden=[...document.querySelectorAll('[data-r]')].filter(e=>getComputedStyle(e).opacity<0.5).length;const noimg=[...document.querySelectorAll('img')].filter(i=>getComputedStyle(i).display!=='none'&&!i.getAttribute('src')).length;
return {over,hidden,noimg,sw:document.documentElement.scrollWidth,iw:innerWidth,title:document.title}}''')
            pg.screenshot(path=fstr(pathlib.Path(__file__).resolve().parents[1] / 'look/shots') + '/s-{lang}-{v}-{c}.png',full_page=True)
            rep.append({'v':v,'c':c,'errs':errs[:4],**info})
        ctx.close()
    b.close()
srv.shutdown()
for r in rep: print(json.dumps(r,ensure_ascii=False))
