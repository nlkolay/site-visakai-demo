import os, pathlib
import json, threading, http.server, functools, socketserver
from playwright.sync_api import sync_playwright
ROOT=str(pathlib.Path(__file__).resolve().parents[1] / 'single'); PORT=8781
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
socketserver.TCPServer.allow_reuse_address=True
srv=socketserver.ThreadingTCPServer(('127.0.0.1',PORT),functools.partial(Q,directory=ROOT))
threading.Thread(target=srv.serve_forever,daemon=True).start()
out={}
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox'])
    for rm in ['no-preference','reduce']:
        ctx=b.new_context(viewport={'width':1440,'height':900},reduced_motion=rm,locale='ru-RU')
        pg=ctx.new_page(); errs=[]
        pg.on('pageerror',lambda e: errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
        pg.goto(f'http://127.0.0.1:{PORT}/visakai-site.html#ru-home'); pg.wait_for_timeout(1500)
        r={'canvases_home':pg.evaluate("document.querySelectorAll('[data-scene] canvas').length"),
           'clock':pg.evaluate("document.querySelector('[data-clock]').textContent"),
           'old_ru_hash':pg.evaluate("location.hash+' '+document.documentElement.lang")}
        # a home scene canvas has drawn something
        r['scene_px']=pg.evaluate("(()=>{const c=document.querySelector('.bento canvas');const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=16)if(d[i]>0)n++;return n})()")
        pg.click('[data-scheme], .tb[data-set=dark], button[aria-label*=тем]', timeout=3000) if False else None
        pg.evaluate("document.documentElement.setAttribute('data-eff', document.documentElement.getAttribute('data-eff')==='dark'?'light':'dark')"); pg.wait_for_timeout(400)
        pg.evaluate("location.hash='#en-services'"); pg.wait_for_timeout(1200)
        r['canvases_services']=pg.evaluate("document.querySelectorAll('[data-scene] canvas').length")
        pg.evaluate("document.getElementById('sv-quote').scrollIntoView()"); pg.wait_for_timeout(500)
        f=pg.locator('#qf')
        def setc(v,on): pg.evaluate(f"(()=>{{const i=document.querySelector('#qf input[name=svc][value={v}]');i.checked={'true' if on else 'false'};i.dispatchEvent(new Event('change',{{bubbles:true}}))}})()")
        for v in ['virt','storage','mail','vdi','link']: setc(v,False)
        def vis(): return pg.evaluate("[...document.querySelectorAll('#qf [data-for]')].map(e=>e.dataset.for+':'+!e.hidden).join(',')")
        r['vis0']=vis()
        for v in ['virt','storage','mail']: setc(v,True)
        r['vis1']=vis()
        pg.fill('#q-cores','128'); pg.fill('#q-tb','10'); pg.fill('#q-users','200'); pg.wait_for_timeout(900)
        r['total']=pg.evaluate("document.querySelector('#est .est-n').textContent")
        r['lines']=pg.evaluate("[...document.querySelectorAll('#est li')].map(l=>l.innerText.replace(/\\s+/g,' '))")
        pg.evaluate("(()=>{const i=document.querySelector('#qf input[name=dep][value=onprem]');i.checked=true;i.dispatchEvent(new Event('change',{bubbles:true}))})()"); pg.wait_for_timeout(300)
        r['hints']=pg.evaluate("[...document.querySelectorAll('#est .hint')].map(e=>e.textContent)")
        pg.evaluate("location.hash='#vi-post-quantum'"); pg.wait_for_timeout(1500)
        r['canvases_pq']=pg.evaluate("document.querySelectorAll('[data-scene] canvas').length")
        pg.mouse.move(700,500); pg.wait_for_timeout(300)
        for v in ['cybersecurity','unmanned-systems','data-centers','soc-platform','projects','company','contact','legal']:
            pg.evaluate(f"location.hash='#vi-{v}'"); pg.wait_for_timeout(700)
        r['errs']=errs[:6]
        out[rm]=r; ctx.close()
    b.close()
srv.shutdown()
print(json.dumps(out,ensure_ascii=False,indent=1))
