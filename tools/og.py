import os, pathlib
# Renders src/img/og.jpg (1200x630): logo and headline over the site background, no photographs.
import re, pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]
sprite = (ROOT/'src/sprite.svg').read_text()
scenes = (ROOT/'src/js/scenes.js').read_text()
html = f'''<!DOCTYPE html><html data-eff="dark"><head><meta charset="utf-8"><style>
:root{{--bg:#07090e;--bg2:#0d1017;--bg3:#141823;--line:#1f2430;--line2:#363d4d;--ink:#f2f4f7;--ink2:#aab2c0;--ink3:#808999;--acc:#8fb0ff;--sig:#ff4d6d;--ok:#4fe0a0;--warn:#ffb547;--ac2:#4f8cff;--cy:#6ccaec}}
html,body{{margin:0;width:1200px;height:630px;background:#07090e;overflow:hidden;font-family:Inter,system-ui,sans-serif}}
.g{{position:absolute;inset:0;background-image:linear-gradient(#1a1f2a 1px,transparent 1px),linear-gradient(90deg,#1a1f2a 1px,transparent 1px);background-size:60px 60px;-webkit-mask-image:radial-gradient(ellipse 70% 80% at 70% 50%,#000 10%,transparent 80%)}}
.glow{{position:absolute;inset:0;background:radial-gradient(34% 50% at 72% 46%,rgba(80,110,255,.22),transparent 70%),radial-gradient(28% 44% at 86% 60%,rgba(108,202,236,.12),transparent 70%)}}
.s{{position:absolute;inset:0}} .s canvas{{width:100%;height:100%;display:block}}
.t{{position:absolute;left:72px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;width:560px;color:#f2f4f7}}
.t svg{{width:300px;height:auto;color:#fff}}
.t h1{{font-size:50px;line-height:1.06;letter-spacing:-.035em;font-weight:600;margin:44px 0 0}}
.t p{{margin:22px 0 0;font-size:22px;color:#aab2c0}}
.bar{{position:absolute;left:0;right:0;bottom:0;height:6px;background:linear-gradient(90deg,#2849c4,#fc1417)}}
</style></head><body>{sprite}<div class="g"></div><div class="glow"></div><div class="s" data-scene="dust" data-hi></div>
<div class="t"><svg viewBox="0 0 845.82 169.3"><use href="#logo"/></svg><h1>We build and protect digital infrastructure</h1><p>visak.ai</p></div><div class="bar"></div>
<script>{scenes}</script><script>VKScenes.mount(document)</script></body></html>'''
out = ROOT/'tools/og.html'; out.write_text(html)
with sync_playwright() as p:
    b = p.chromium.launch( args=['--no-sandbox'])
    pg = b.new_page(viewport={'width':1200,'height':630}, device_scale_factor=1)
    pg.goto(out.as_uri()); pg.wait_for_timeout(5000)
    pg.screenshot(path=str(ROOT/'tools/og.png'))
    b.close()
from PIL import Image
Image.open(ROOT/'tools/og.png').convert('RGB').save(ROOT/'src/img/og.jpg', quality=86, optimize=True, progressive=True)
print('og ok')
