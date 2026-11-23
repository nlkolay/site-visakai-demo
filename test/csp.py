import os, pathlib
import threading, http.server, functools, socketserver, re
from playwright.sync_api import sync_playwright
ROOT=str(pathlib.Path(__file__).resolve().parents[1] / 'dist'); PORT=8774
hdr=open(ROOT+'/_headers').read()
csp=re.search(r'Content-Security-Policy: (.+)',hdr).group(1).replace(' upgrade-insecure-requests','').replace('; upgrade-insecure-requests','')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
    def end_headers(self):
        self.send_header('Content-Security-Policy',csp); super().end_headers()
socketserver.TCPServer.allow_reuse_address=True
srv=socketserver.ThreadingTCPServer(('127.0.0.1',PORT),functools.partial(Q,directory=ROOT))
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox'])
    ctx=b.new_context(locale='ru-RU'); pg=ctx.new_page(); msgs=[]
    pg.on('console',lambda m: msgs.append(m.text) if m.type in ('error','warning') else None)
    pg.on('pageerror',lambda e: msgs.append(str(e)))
    pg.goto(f'http://127.0.0.1:{PORT}/',wait_until='networkidle'); pg.wait_for_timeout(500)
    print('root redirect ->',pg.url)
    for u in ['en/','vi/soc-platform/','en/post-quantum/','vi/services/','en/cybersecurity/','en/nope/']:
        pg.goto(f'http://127.0.0.1:{PORT}/{u}',wait_until='networkidle'); pg.wait_for_timeout(400)
        fonts=pg.evaluate("[...document.fonts].filter(f=>f.status=='loaded').map(f=>f.family).join()")
        print(u, '| js' , pg.evaluate("!!window.__vk"), '| fonts', fonts[:40], '| eff', pg.evaluate("document.documentElement.dataset.eff"))
    pg.goto(f'http://127.0.0.1:{PORT}/en/contact/',wait_until='networkidle')
    pg.fill('#cf-name','Test'); pg.fill('#cf-mail','a@b.co'); pg.check('#cf-consent'); pg.click('#cf button[type=submit]'); pg.wait_for_timeout(400)
    print('contact result:', pg.inner_text('#cf-res')[:60].replace('\n',' | '))
    print('console:', [m for m in msgs if 'net::ERR' not in m][:6])
    b.close()
srv.shutdown()
