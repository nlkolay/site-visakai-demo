#!/usr/bin/env node
// Post-deploy IndexNow notifier for Bing/Copilot and Yandex.
// Usage: INDEXNOW_KEY=<key> SITE_URL=https://visak.ai node scripts/indexnow.mjs

import fs from 'node:fs';
import path from 'node:path';

const key = process.env.INDEXNOW_KEY || '';
const site = (process.env.SITE_URL || 'https://visak.ai').replace(/\/$/, '');
if (!key) {
  console.log('INDEXNOW_KEY not set; skipping IndexNow ping.');
  process.exit(0);
}

const sitemapPath = path.resolve('dist/sitemap-0.xml');
if (!fs.existsSync(sitemapPath)) {
  console.error('Sitemap not found:', sitemapPath);
  process.exit(1);
}

const xml = fs.readFileSync(sitemapPath, 'utf8');
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const host = new URL(site).host;

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({
    host,
    key,
    keyLocation: `${site}/${key}.txt`,
    urlList
  })
});

console.log(`IndexNow response: HTTP ${res.status} (${urlList.length} URLs submitted)`);
if (!res.ok) process.exit(1);
