#!/usr/bin/env node
// Automated SEO, Security, Anti-Slop, and Performance Budget Gatekeeper for VISAKAI (Astro 7.x)
// Usage: node scripts/audit-seo.mjs [distDir]

import fs from 'node:fs';
import path from 'node:path';

const DIST = path.resolve(process.argv[2] || 'dist');
const errors = [];
const warnings = [];

const fail = (msg) => errors.push(msg);
const warn = (msg) => warnings.push(msg);

if (!fs.existsSync(DIST)) {
  console.error(`FAIL: dist directory not found: ${DIST}`);
  process.exit(1);
}

function walk(dir, acc = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(full, acc);
    else acc.push(full);
  }
  return acc;
}

const files = walk(DIST);
const htmlFiles = files.filter((f) => f.endsWith('.html') && !f.includes(`${path.sep}admin${path.sep}`));
const cssFiles = files.filter((f) => f.endsWith('.css'));
const jsFiles = files.filter((f) => f.endsWith('.js'));
const fontFiles = files.filter((f) => f.endsWith('.woff2'));

// 1. Performance budgets (AGENTS.md & SPEC.md)
const totalCssBytes = cssFiles.reduce((s, f) => s + fs.statSync(f).size, 0);
const totalJsBytes = jsFiles.reduce((s, f) => s + fs.statSync(f).size, 0);

if (totalCssBytes > 35 * 1024) fail(`CSS budget exceeded: ${(totalCssBytes / 1024).toFixed(1)} KB > 35.0 KB`);
if (totalJsBytes > 15 * 1024) fail(`JS budget exceeded: ${(totalJsBytes / 1024).toFixed(1)} KB > 15.0 KB`);

// Check zero latin-ext fonts
for (const f of fontFiles) {
  if (f.includes('latin-ext')) fail(`Forbidden latin-ext font shipped: ${path.relative(DIST, f)}`);
}

// 2. Anti-slop CSS check
const cssAll = cssFiles.map((f) => fs.readFileSync(f, 'utf8')).join('\n');
if (/backdrop-filter/i.test(cssAll)) fail('Banned AI-slop CSS: backdrop-filter found in built CSS');
if (/linear-gradient|radial-gradient/i.test(cssAll)) fail('Banned AI-slop CSS: gradient found in built CSS');
if (/\bInter\b|\bMontserrat\b/.test(cssAll)) fail('Legacy font Inter/Montserrat still referenced in built CSS');

// 3. robots.txt check
const robotsPath = path.join(DIST, 'robots.txt');
if (!fs.existsSync(robotsPath)) fail('Missing robots.txt');
else {
  const robots = fs.readFileSync(robotsPath, 'utf8');
  for (const bot of ['Googlebot', 'Bingbot', 'coccocbot', 'Yandex', 'Sitemap:']) {
    if (!robots.includes(bot)) fail(`robots.txt missing required directive: ${bot}`);
  }
}

// 4. RFC 9116 security.txt check
const secPath = path.join(DIST, '.well-known', 'security.txt');
if (!fs.existsSync(secPath)) fail('Missing .well-known/security.txt');
else {
  const sec = fs.readFileSync(secPath, 'utf8');
  for (const req of ['Contact: mailto:', 'Expires:', 'Canonical:', 'Preferred-Languages:', 'Policy:']) {
    if (!sec.includes(req)) fail(`security.txt missing RFC 9116 field: ${req}`);
  if (/^Preferred-Languages:.*\bru\b/im.test(sec)) fail('security.txt must not advertise ru locale');
  }
  const m = sec.match(/^Expires:\s*(.+)$/m);
  if (m) {
    const exp = Date.parse(m[1].trim());
    const now = Date.now();
    const days = (exp - now) / 86400000;
    if (Number.isNaN(exp) || days <= 0) fail(`security.txt Expires is invalid or expired: ${m[1]}`);
    else if (days > 370) fail(`security.txt Expires > 12 months ahead (${Math.round(days)} days)`);
    else if (days < 30) warn(`security.txt expires in ${Math.round(days)} days`);
  }
}

// 5. Anti-cliché EN/VI & SEO per-page audit
const EN_BANNED = [
  'delve', 'underscore', 'showcase', 'tapestry', 'realm', 'groundbreaking', 'cutting-edge',
  'seamless', 'robust', 'pivotal', 'vibrant', 'boasts', 'serves as a testament',
  'evolving landscape', 'holistic', 'synergy', 'unlock the power', 'elevate your'
];
const VI_BANNED = ['không chỉ', 'mà là', 'không đơn thuần', 'mà còn'];

let localizedCount = 0;
for (const f of htmlFiles) {
  const rel = path.relative(DIST, f);
  const html = fs.readFileSync(f, 'utf8');
  const is404 = rel.includes('404');

  // Strict CSP compliance: zero executable inline scripts & zero inline style attributes
  if (/<script(?![^>]*src=)(?![^>]*type="application\/ld\+json")/i.test(html)) {
    fail(`${rel}: inline executable <script> violates strict CSP script-src 'self'`);
  }
  if (/\sstyle="/i.test(html)) {
    fail(`${rel}: inline style="..." violates strict CSP style-src 'self'`);
  }

  // Must NEVER emit FAQPage JSON-LD (deprecated May 2026)
  if (/FAQPage/i.test(html)) fail(`${rel}: deprecated FAQPage JSON-LD detected`);

  // Must NOT use JS auto-redirect on root index.html
  if (rel === 'index.html' && /location\.replace|http-equiv="refresh"/i.test(html)) {
    fail('index.html: forbidden JS/meta auto-redirect detected on root');
  }

  // Canonical + reciprocal hreflang on indexable pages
  if (!is404) {
    if (!/<link\s+rel="canonical"\s+href="https?:\/\/[^"]+"/i.test(html)) {
      fail(`${rel}: missing absolute rel="canonical"`);
    }
    for (const hl of ['en', 'vi', 'x-default']) {
      if (!new RegExp(`hreflang="${hl}"`, 'i').test(html)) {
        fail(`${rel}: missing hreflang="${hl}"`);
      }
    }
    // Validate JSON-LD parses cleanly
    for (const m of html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)) {
      try { JSON.parse(m[1]); } catch (e) { fail(`${rel}: invalid JSON-LD (${e.message})`); }
    }
  }

  // PDPL 2026 unbundled checkboxes check on contact pages
  if (rel.endsWith(`contact${path.sep}index.html`)) {
    if (!html.includes('name="consent_inquiry"') || !html.includes('name="consent_marketing"')) {
      fail(`${rel}: missing unbundled PDPL 2026 consent checkboxes`);
    }
    if (/name="consent_(?:inquiry|marketing)"[^>]*checked/i.test(html)) {
      fail(`${rel}: PDPL 2026 violation — consent checkbox is pre-checked`);
    }
  }

  // Strip scripts/styles for text cliché scan
  const bodyText = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .toLowerCase();

  if (rel.startsWith(`en${path.sep}`)) {
    localizedCount++;
    for (const w of EN_BANNED) {
      if (new RegExp(`\\b${w.replace(/\s+/g, '\\s+')}\\b`, 'i').test(bodyText)) {
        fail(`${rel}: banned EN AI cliché "${w}"`);
      }
    }
  } else if (rel.startsWith(`vi${path.sep}`)) {
    localizedCount++;
    for (const w of VI_BANNED) {
      if (bodyText.includes(w)) fail(`${rel}: banned VI AI cliché "${w}"`);
    }
  }
}

console.log(JSON.stringify({
  dist: DIST,
  htmlPages: htmlFiles.length,
  localizedPages: localizedCount,
  cssKB: Number((totalCssBytes / 1024).toFixed(2)),
  jsKB: Number((totalJsBytes / 1024).toFixed(2)),
  fontsCount: fontFiles.length,
  warnings,
  errors
}, null, 2));

if (errors.length > 0) {
  console.error(`\nAUDIT FAILED with ${errors.length} error(s).`);
  process.exit(1);
}
console.log('\nAUDIT PASSED: 0 errors.');
