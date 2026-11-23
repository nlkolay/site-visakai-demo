// node build.mjs  ->  dist/ (production site)  and  preview/ (single-page preview of the same pages)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { renderPage, LANGS, SITE_LANGS, ORDER, NAMES, VIEWS } from './src/views.mjs';
import ADD from './src/i18n.add.mjs';
import V4A from './src/i18n.v4a.mjs';
import V4B from './src/i18n.v4b.mjs';
import V5 from './src/i18n.v5.mjs';
import V6 from './src/i18n.v6.mjs';
import V7 from './src/i18n.v7.mjs';
import V8 from './src/i18n.v8.mjs';
import V9 from './src/i18n.v9.mjs';
import V10 from './src/i18n.v10.mjs';
import V11 from './src/i18n.v11.mjs';
import V12 from './src/i18n.v12.mjs';
import V13 from './src/i18n.v13.mjs';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const P = (...a) => path.join(ROOT, ...a);
const cfg = JSON.parse(fs.readFileSync(P('site.config.json'), 'utf8'));
const T = Object.assign(JSON.parse(fs.readFileSync(P('src/i18n.base.json'), 'utf8')), ADD, V4A, V4B, V5, V6, V7, V8, V9, V10, V11, V12, V13);
const SITE = cfg.SITE.replace(/\/$/, '');
const BASE = cfg.BASE || '/';

// ---------------------------------------------------------------- text rules
const RULES = [[/[ёЁ]/, 'letter yo'], [/[\u2014\u2013]/, 'long dash'], [/бесплатн|\bfree\b|\btrial\b|miễn phí|dùng thử/i, 'free offer'], [/!/, 'exclamation mark']];
const problems = [];
for (const [k, v] of Object.entries(T)) {
  if (!Array.isArray(v) || v.length !== 3) { problems.push(`${k}: needs 3 strings`); continue; }
  v.forEach((s, i) => {
    if (!s && k !== 'ft_ref') problems.push(`${k}[${LANGS[i]}]: empty`);
    for (const [re, n] of RULES) if (re.test(s)) problems.push(`${k}[${LANGS[i]}]: ${n}: ${s.slice(0, 90)}`);
  });
}
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }

// ---------------------------------------------------------------- helpers
const rm = d => fs.rmSync(d, { recursive: true, force: true });
const mk = d => fs.mkdirSync(d, { recursive: true });
const write = (f, s) => { mk(path.dirname(f)); fs.writeFileSync(f, s); };
const hash = b => crypto.createHash('sha256').update(b).digest('hex').slice(0, 10);
const sha256b64 = s => crypto.createHash('sha256').update(s, 'utf8').digest('base64');
const escA = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const json = o => JSON.stringify(o).replace(/</g, '\\u003c');

const SPRITE = fs.readFileSync(P('src/sprite.svg'), 'utf8').trim();
// the site is published in English and Vietnamese, so the Cyrillic subsets are not shipped
const SUBSETS = ['latin', 'latin-ext', 'vietnamese'];
// unicode ranges of the Inter subsets (from @fontsource-variable/inter, opsz build)
const RANGES = JSON.parse(fs.readFileSync(P('src/fonts/ranges.json'), 'utf8'));
const FACES = urlOf => SUBSETS.map(s => `@font-face{font-family:"Inter Variable";font-style:normal;font-display:swap;font-weight:100 900;src:url(${urlOf(s)}) format("woff2-variations"),url(${urlOf(s)}) format("woff2");unicode-range:${RANGES[s]}}`).join('\n');
const RANGES_M = JSON.parse(fs.readFileSync(P('src/fonts/ranges-montserrat.json'), 'utf8'));
const FACES_M = urlOf => SUBSETS.map(s => `@font-face{font-family:"Montserrat Variable";font-style:normal;font-display:swap;font-weight:100 900;src:url(${urlOf(s)}) format("woff2-variations"),url(${urlOf(s)}) format("woff2");unicode-range:${RANGES_M[s]}}`).join('\n');
const PRELOAD_FONTS = { en: ['latin'], vi: ['latin', 'vietnamese'] };

const HEAD_JS = "(function(d,w){var r=d.documentElement,s;r.classList.add('js');try{s=w.localStorage.getItem('vk-scheme')}catch(e){}if(s!=='light'&&s!=='dark')s=w.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';r.setAttribute('data-eff',s);w.setTimeout(function(){if(!w.__vk)r.classList.remove('js')},3000)})(document,window)";
const REDIRECT_JS = `(function(w){var l,a=['vi','en'];try{l=w.localStorage.getItem('vk-lang')}catch(e){}if(a.indexOf(l)<0){l='';var n=w.navigator.languages||[w.navigator.language||''];for(var i=0;i<n.length&&!l;i++){var c=String(n[i]).slice(0,2).toLowerCase();if(a.indexOf(c)>-1)l=c}}w.location.replace('${BASE}'+(l||'${cfg.DEFAULT_LANG}')+'/'+w.location.search)})(window)`;

// scenes are drawn in code, app logic follows
const JS = () => fs.readFileSync(P('src/js/scenes.js'), 'utf8') + '\n' + fs.readFileSync(P('src/js/app.js'), 'utf8');

const CSS = () => ['base', 'v3', 'v4', 'v5', 'v6', 'v7', 'v8', 'v9', 'v10', 'v12', 'v13'].map(n => fs.readFileSync(P(`src/css/${n}.css`), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').split('\n').map(l => l.trim()).filter(Boolean).join('\n')).join('\n') + '\n';

function buildAssets(out, prod) {
  const map = {};
  const put = (rel, src) => {
    const buf = fs.readFileSync(src);
    let name = rel;
    if (prod) { const ext = path.extname(rel); name = rel.slice(0, -ext.length) + '.' + hash(buf) + ext; }
    write(path.join(out, 'assets', name), buf);
    map[rel] = name;
    return name;
  };
  if (prod) put('img/og.jpg', P('src/img/og.jpg'));
  // production serves its own copy of Inter; the preview takes Inter from Google Fonts
  if (prod) for (const s of SUBSETS) { put(`fonts/inter-${s}.woff2`, P(`src/fonts/inter-${s}-opsz-normal.woff2`)); put(`fonts/montserrat-${s}.woff2`, P(`src/fonts/montserrat-${s}.woff2`)); }
  const faces = !prod ? '' : SUBSETS.map(s => `@font-face{font-family:"Inter Variable";font-style:normal;font-display:swap;font-weight:100 900;src:url(${map[`fonts/inter-${s}.woff2`]}) format("woff2-variations"),url(${map[`fonts/inter-${s}.woff2`]}) format("woff2");unicode-range:${RANGES[s]}}`).join('\n')
    .replace(/url\(fonts\//g, 'url(fonts/');
  const facesM = !prod ? '' : FACES_M(x => map[`fonts/montserrat-${x}.woff2`]);
  const css = faces + '\n' + facesM + '\n' + CSS();
  // font urls are relative to the css file, which lives in assets/
  const cssName = prod ? `site.${hash(Buffer.from(css))}.css` : 'site.css';
  write(path.join(out, 'assets', cssName), css);
  const js = JS();
  const jsName = prod ? `app.${hash(Buffer.from(js))}.js` : 'app.js';
  write(path.join(out, 'assets', jsName), js);
  fs.copyFileSync(P('src/favicon.svg'), path.join(out, 'favicon.svg'));
  if (prod) fs.copyFileSync(P('src/img/apple-touch-icon.png'), path.join(out, 'apple-touch-icon.png'));
  return { map, css: cssName, js: jsName };
}

const pageUrl = (l, v) => `${SITE}${BASE}${l}/${v === 'home' ? '' : v + '/'}`;
const render = (view, lang, mode, asset) => {
  const pg = renderPage(T, { PRICES: cfg.PRICES, BASE, MAIL: cfg.MAIL, LEGAL_MAIL: cfg.LEGAL_MAIL || 'info@visak.ai', asset }, view, lang, mode);
  Object.assign(pg.vk, { endpoint: cfg.FORM_ENDPOINT || '', mail: cfg.MAIL });
  return pg;
};
const LOCALE = { en: 'en_US', vi: 'vi_VN' };

function orgLd() {
  return {
    '@context': 'https://schema.org', '@type': 'Organization', name: 'VISAKAI', legalName: 'VISAKAI TECHNOLOGY JOINT STOCK COMPANY',
    url: SITE + '/', logo: SITE + BASE + 'apple-touch-icon.png', email: cfg.MAIL, taxID: '3703009989',
    address: { '@type': 'PostalAddress', streetAddress: 'Số 424/11A, đường Lê Hồng Phong, Khu 4, Phường Phú Lợi', addressLocality: 'Thành phố Hồ Chí Minh', addressCountry: 'VN' }
  };
}

// ---------------------------------------------------------------- production
function buildProd() {
  const out = P('dist'); rm(out); mk(out);
  const A = buildAssets(out, true);
  const asset = p => A.map[p] || p;
  const aurl = p => `${BASE}assets/${asset(p)}`;
  const pages = [];
  for (const lang of SITE_LANGS) for (const view of VIEWS) {
    const pg = render(view, lang, 'prod', asset);
    const real = view !== '404';
    const alt = real ? ORDER.map(l => `<link rel="alternate" hreflang="${l}" href="${pageUrl(l, view)}">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${pageUrl(cfg.DEFAULT_LANG, view)}">` : '';
    const fonts = PRELOAD_FONTS[lang].flatMap(s => [`<link rel="preload" href="${aurl(`fonts/inter-${s}.woff2`)}" as="font" type="font/woff2" crossorigin>`, `<link rel="preload" href="${aurl(`fonts/montserrat-${s}.woff2`)}" as="font" type="font/woff2" crossorigin>`]).join('\n');
    const html = `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${escA(pg.title)}</title>
<meta name="description" content="${escA(pg.desc)}">
${real ? `<link rel="canonical" href="${pageUrl(lang, view)}">\n${alt}` : '<meta name="robots" content="noindex">'}
<meta property="og:type" content="website">
<meta property="og:site_name" content="VISAKAI">
<meta property="og:title" content="${escA(pg.title)}">
<meta property="og:description" content="${escA(pg.desc)}">
${real ? `<meta property="og:url" content="${pageUrl(lang, view)}">\n` : ''}<meta property="og:image" content="${SITE}${aurl('img/og.jpg')}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="${LOCALE[lang]}">
<meta name="twitter:card" content="summary_large_image">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#07090e" media="(prefers-color-scheme: dark)">
<script>${HEAD_JS}</script>
${fonts}
<link rel="stylesheet" href="${BASE}assets/${A.css}">
<link rel="icon" href="${BASE}favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${BASE}apple-touch-icon.png">
<link rel="manifest" href="${BASE}site.webmanifest">
${view === 'home' ? `<script type="application/ld+json">${json(orgLd())}</script>\n` : ''}<script src="${BASE}assets/${A.js}" defer></script>
</head>
<body>
<a class="skip" href="#main">${pg.skip}</a>
${SPRITE}
${pg.header}
<main id="main">${pg.main}</main>
${pg.footer}
<script type="application/json" id="vk">${json(pg.vk)}</script>
</body>
</html>
`;
    const file = view === '404' ? path.join(out, lang, '404.html') : path.join(out, lang, view === 'home' ? '' : view, 'index.html');
    write(file, html);
    pages.push({ lang, view, file });
    if (view === '404' && lang === cfg.DEFAULT_LANG) write(path.join(out, '404.html'), html);
  }
  // language chooser at the root
  const alts = ORDER.map(l => `<link rel="alternate" hreflang="${l}" href="${pageUrl(l, 'home')}">`).join('\n');
  write(path.join(out, 'index.html'), `<!DOCTYPE html>
<html lang="${cfg.DEFAULT_LANG}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>VISAKAI</title>
<link rel="canonical" href="${pageUrl(cfg.DEFAULT_LANG, 'home')}">
${alts}
<link rel="alternate" hreflang="x-default" href="${pageUrl(cfg.DEFAULT_LANG, 'home')}">
<link rel="icon" href="${BASE}favicon.svg" type="image/svg+xml">
<script>${REDIRECT_JS}</script>
<noscript><meta http-equiv="refresh" content="0; url=${BASE}${cfg.DEFAULT_LANG}/"></noscript>
<style>body{font:17px/1.6 system-ui,sans-serif;margin:48px}a{margin-right:20px}</style>
</head>
<body><p>${ORDER.map(l => `<a href="${BASE}${l}/" hreflang="${l}" lang="${l}">${NAMES[l]}</a>`).join('')}</p></body>
</html>
`);
  // sitemap, robots, manifest, security.txt
  const urls = VIEWS.filter(v => v !== '404').flatMap(v => SITE_LANGS.map(l => `<url><loc>${pageUrl(l, v)}</loc><lastmod>${cfg.UPDATED}</lastmod>${ORDER.map(x => `<xhtml:link rel="alternate" hreflang="${x}" href="${pageUrl(x, v)}"/>`).join('')}<xhtml:link rel="alternate" hreflang="x-default" href="${pageUrl(cfg.DEFAULT_LANG, v)}"/></url>`));
  write(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`);
  write(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}${BASE}sitemap.xml\n`);
  write(path.join(out, '.nojekyll'), '');
  write(path.join(out, 'site.webmanifest'), JSON.stringify({ name: 'VISAKAI', short_name: 'VISAKAI', start_url: BASE, display: 'browser', background_color: '#07090e', theme_color: '#07090e', icons: [{ src: BASE + 'favicon.svg', sizes: 'any', type: 'image/svg+xml' }, { src: BASE + 'apple-touch-icon.png', sizes: '180x180', type: 'image/png' }] }, null, 2));
  const secMail = cfg.SECURITY_MAIL || cfg.LEGAL_MAIL || cfg.MAIL;
  write(path.join(out, '.well-known', 'security.txt'), `Contact: mailto:${secMail}\nExpires: 2027-11-23T00:00:00.000Z\nPreferred-Languages: vi, en\nCanonical: ${SITE}/.well-known/security.txt\n`);
  // security headers
  const ep = cfg.FORM_ENDPOINT && /^https?:\/\//i.test(cfg.FORM_ENDPOINT) ? ' ' + new URL(cfg.FORM_ENDPOINT).origin : '';
  const csp = `default-src 'self'; script-src 'self' 'sha256-${sha256b64(HEAD_JS)}' 'sha256-${sha256b64(REDIRECT_JS)}'; style-src 'self' 'sha256-${sha256b64('body{font:17px/1.6 system-ui,sans-serif;margin:48px}a{margin-right:20px}')}'; style-src-attr 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'${ep}; form-action 'self'; base-uri 'self'; frame-ancestors 'none'; object-src 'none'; manifest-src 'self'; upgrade-insecure-requests`;
  const H = [['Content-Security-Policy', csp], ['Strict-Transport-Security', 'max-age=31536000; includeSubDomains'], ['X-Content-Type-Options', 'nosniff'], ['Referrer-Policy', 'strict-origin-when-cross-origin'], ['Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()'], ['Cross-Origin-Opener-Policy', 'same-origin'], ['X-Frame-Options', 'DENY']];
  // old Russian addresses lead to the same page in English
  write(path.join(out, '_redirects'), ['/ru /en/ 301', '/ru/* /en/:splat 301'].join('\n') + '\n');
  write(path.join(out, '_headers'), `/*\n${H.map(h => `  ${h[0]}: ${h[1]}`).join('\n')}\n\n/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n`);
  write(P('deploy', 'nginx.conf.example'), `# VISAKAI static site (Enterprise Linux: Debian 12 / Ubuntu 24.04 LTS / RHEL 9).
# Put the contents of dist/ into /var/www/visak.ai
# Optional rate limit zone (place in http {} block of /etc/nginx/nginx.conf):
#   limit_req_zone $binary_remote_addr zone=visakai_form:10m rate=5r/m;

server {
  listen 80;
  listen [::]:80;
  server_name visak.ai www.visak.ai;
  server_tokens off;
  return 301 https://visak.ai$request_uri;
}

server {
  listen 443 ssl;
  listen [::]:443 ssl;
  # Nginx >= 1.25.1 uses "http2 on;". For Nginx 1.18-1.24 use "listen 443 ssl http2;" instead.
  http2 on;
  server_name www.visak.ai;
  server_tokens off;
  # ssl_certificate /etc/letsencrypt/live/visak.ai/fullchain.pem;
  # ssl_certificate_key /etc/letsencrypt/live/visak.ai/privkey.pem;
  add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
  return 301 https://visak.ai$request_uri;
}

server {
  listen 443 ssl;
  listen [::]:443 ssl;
  # Nginx >= 1.25.1 uses "http2 on;". For Nginx 1.18-1.24 use "listen 443 ssl http2;" instead.
  http2 on;
  server_name visak.ai;
  server_tokens off;
  # ssl_certificate /etc/letsencrypt/live/visak.ai/fullchain.pem;
  # ssl_certificate_key /etc/letsencrypt/live/visak.ai/privkey.pem;
  # ssl_protocols TLSv1.2 TLSv1.3;
  # ssl_prefer_server_ciphers off;

  root /var/www/visak.ai;
  index index.html;
  charset utf-8;

  gzip on;
  gzip_vary on;
  gzip_min_length 1024;
  gzip_types text/css application/javascript image/svg+xml application/json application/xml text/plain;

${H.map(h => `  add_header ${h[0]} "${h[1]}" always;`).join('\n')}
  add_header Cache-Control "public, max-age=300, must-revalidate" always;

  location /assets/ {
${H.map(h => `    add_header ${h[0]} "${h[1]}" always;`).join('\n')}
    add_header Cache-Control "public, max-age=31536000, immutable" always;
    try_files $uri =404;
  }

  # Uncomment when deploy/form-handler is running on 127.0.0.1:8787 and FORM_ENDPOINT="/api/contact"
  # location = /api/contact {
  #   limit_req zone=visakai_form burst=3 nodelay;
  #   client_max_body_size 32k;
  #   proxy_pass http://127.0.0.1:8787/api/contact;
  #   proxy_http_version 1.1;
  #   proxy_set_header Host $host;
  #   proxy_set_header X-Real-IP $remote_addr;
  #   proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
  #   proxy_set_header X-Forwarded-Proto $scheme;
  #   proxy_connect_timeout 5s;
  #   proxy_read_timeout 10s;
  # }

  location ~ ^/ru(?:/(?<rest>.*))?$ {
    return 301 /en/$rest$is_args$args;
  }
  location ~ ^/(?<lg>vi|en)/ {
    try_files $uri $uri/ =404;
    error_page 404 /$lg/404.html;
  }
  location / {
    try_files $uri $uri/ =404;
  }
  error_page 404 /404.html;
}
`);
  return pages;
}

// ---------------------------------------------------------------- preview (one HTML file, hash routes)
function buildPreview() {
  const out = P('preview'); rm(out); mk(out);
  const A = buildAssets(out, false);
  for (const lang of SITE_LANGS) {
    const all = {};
    for (const view of VIEWS) { const pg = render(view, lang, 'preview'); all[view] = { title: pg.title, header: pg.header, main: pg.main, footer: pg.footer, vk: pg.vk }; }
    write(path.join(out, 'pages', lang + '.js'), `window.__PAGES=window.__PAGES||{};window.__PAGES[${JSON.stringify(lang)}]=${JSON.stringify(all)};\n`);
  }
  write(path.join(out, 'index.html'), `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>VISAKAI</title>
<meta name="color-scheme" content="light dark">
<script>${HEAD_JS}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,100..900&amp;family=Montserrat:wght@500..800&amp;display=swap">
<link rel="stylesheet" href="assets/${A.css}">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<script src="assets/${A.js}" defer></script>
</head>
<body>
<a class="skip" href="#main" data-scroll="main">${T.skip[1]}</a>
${SPRITE}
<div id="app"></div>
</body>
</html>
`);
}

// ---------------------------------------------------------------- single review file (all pages, both languages, pictures and font inside)
function buildSingle() {
  const out = P('single'); rm(out); mk(out);
  const b64 = f => fs.readFileSync(f).toString('base64');
  const fonts = FACES(s => `data:font/woff2;base64,${b64(P(`src/fonts/inter-${s}-opsz-normal.woff2`))}`) + '\n' + FACES_M(s => `data:font/woff2;base64,${b64(P(`src/fonts/montserrat-${s}.woff2`))}`);
  const PAGES = {};
  for (const lang of SITE_LANGS) {
    PAGES[lang] = {};
    for (const view of VIEWS) {
      const pg = renderPage(T, { PRICES: cfg.PRICES, BASE, MAIL: cfg.MAIL, LEGAL_MAIL: cfg.LEGAL_MAIL || 'info@visak.ai', single: true }, view, lang, 'preview');
      Object.assign(pg.vk, { endpoint: cfg.FORM_ENDPOINT || '', mail: cfg.MAIL });
      PAGES[lang][view] = { title: pg.title, header: pg.header, main: pg.main, footer: pg.footer, vk: pg.vk };
    }
  }
  const js = JS();
  const safe = o => JSON.stringify(o).replace(/<\//g, '<\\/');
  const fav = 'data:image/svg+xml;base64,' + b64(P('src/favicon.svg'));
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>VISAKAI</title>
<meta name="color-scheme" content="light dark">
<meta name="robots" content="noindex">
<link rel="icon" href="${fav}" type="image/svg+xml">
<script>${HEAD_JS}</script>
<style>
${fonts}
${CSS()}</style>
</head>
<body>
<a class="skip" href="#main" data-scroll="main">${T.skip[1]}</a>
${SPRITE}
<div id="app"></div>
<script>window.__PAGES=${safe(PAGES)};</script>
<script>
${js}</script>
</body>
</html>
`;
  write(path.join(out, 'visakai-site.html'), html);
  return html.length;
}

const pages = buildProd();
buildPreview();
const singleSize = buildSingle();

// ---------------------------------------------------------------- checks on the rendered pages
const issues = [];
const exists = u => {
  const clean = u.split('#')[0].split('?')[0];
  if (!clean) return true;
  const f = path.join(P('dist'), clean.replace(BASE, '/'));
  return fs.existsSync(f) && (fs.statSync(f).isFile() || fs.existsSync(path.join(f, 'index.html')));
};
for (const p of pages) {
  const html = fs.readFileSync(p.file, 'utf8');
  const text = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ');
  for (const [re, n] of RULES) if (n !== 'exclamation mark' && re.test(text)) issues.push(`${p.lang}/${p.view}: ${n}`);
  // fonts carry no Cyrillic, and no Russian text should reach the published pages
  const cy = html.match(/[\u0400-\u04FF]+/);
  if (cy) issues.push(`${p.lang}/${p.view}: Cyrillic text "${cy[0]}"`);
  for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const u = m[1];
    if (/^(mailto:|https?:|#|data:)/.test(u)) continue;
    if (!exists(u)) issues.push(`${p.lang}/${p.view}: broken ${u}`);
  }
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));
  for (const m of html.matchAll(/href="#([^"]+)"/g)) if (!ids.has(m[1])) issues.push(`${p.lang}/${p.view}: missing anchor #${m[1]}`);
  const dup = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]).filter((v, i, a) => a.indexOf(v) !== i);
  if (dup.length) issues.push(`${p.lang}/${p.view}: duplicate ids ${[...new Set(dup)].join(',')}`);
}
if (issues.length) { console.error(issues.join('\n')); process.exit(1); }
console.log(`ok: ${pages.length} pages, ${Object.keys(T).length} strings, single file ${(singleSize / 1048576).toFixed(1)} MB`);
