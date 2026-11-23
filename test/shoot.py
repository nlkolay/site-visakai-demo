import os, pathlib
import sys, json, threading, http.server, functools, socketserver, time
from playwright.sync_api import sync_playwright
ROOT=str(pathlib.Path(__file__).resolve().parents[1] / 'dist'); PORT=8770
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
socketserver.TCPServer.allow_reuse_address=True
srv=socketserver.ThreadingTCPServer(('127.0.0.1',PORT),functools.partial(Q,directory=ROOT))
threading.Thread(target=srv.serve_forever,daemon=True).start()
views=sys.argv[1].split(',') if len(sys.argv)>1 else ['home']
combos=sys.argv[2].split(',') if len(sys.argv)>2 else ['d-light','m-light','d-dark','m-dark']
lang=sys.argv[3] if len(sys.argv)>3 else 'en'
report=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox'])
    for c in combos:
        dev,th=c.split('-')
        ctx=b.new_context(viewport={'width':1440,'height':900} if dev=='d' else {'width':390,'height':844},device_scale_factor=1 if dev=='d' else 2,color_scheme=th,is_mobile=dev=='m',has_touch=dev=='m')
        for v in views:
            pg=ctx.new_page(); errs=[]
            pg.on('pageerror',lambda e: errs.append(str(e)))
            pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
            url=f'http://127.0.0.1:{PORT}/{lang}/'+('' if v=='home' else v+'/')
            pg.goto(url,wait_until='networkidle'); pg.wait_for_timeout(600)
            h=pg.evaluate('document.documentElement.scrollHeight')
            y=0
            while y<h:
                pg.evaluate(f'window.scrollTo(0,{y})'); pg.wait_for_timeout(130); y+=500; h=pg.evaluate('document.documentElement.scrollHeight')
            pg.evaluate('window.scrollTo(0,0)'); pg.wait_for_timeout(1700)
            info=pg.evaluate('''()=>{const W=document.documentElement.clientWidth;const over=[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.right>W+1)&&getComputedStyle(e).position!=='fixed'&&!e.closest('.mq,.hero-media,.trails,.strip,.scroll-x,.tablist,.subnav,.xt,.cta,.quote,.wm,.sprite,.hp,.skip,.mega,.lang-menu')}).slice(0,6).map(e=>e.tagName+'.'+e.className+':'+Math.round(e.getBoundingClientRect().right));
const eff=document.documentElement.dataset.eff;const bad=[...document.querySelectorAll('img')].filter(i=>i.offsetParent!==null||getComputedStyle(i).display!=='none').filter(i=>(eff==='light'&&i.classList.contains('night'))||(eff==='dark'&&i.classList.contains('day'))).length;
const loaded=performance.getEntriesByType('resource').filter(r=>/\\.jpg/.test(r.name)).map(r=>r.name.split('/').pop().replace(/\\.[0-9a-f]{10}\\./,'.'));
const hidden=[...document.querySelectorAll('[data-r]')].filter(e=>getComputedStyle(e).opacity<0.5).length;
return {eff,over,badImgs:bad,loaded,hidden,sw:document.documentElement.scrollWidth,cw:W}}''')
            pg.screenshot(path=fstr(pathlib.Path(__file__).resolve().parents[1] / 'look/shots') + '/{lang}-{v}-{c}.png',full_page=True)
            report.append({'v':v,'c':c,'errs':errs[:5],**info})
            pg.close()
        ctx.close()
    b.close()
srv.shutdown()
for r in report: print(json.dumps(r,ensure_ascii=False))
