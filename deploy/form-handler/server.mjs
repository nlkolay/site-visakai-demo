// Self-hosted Vietnam VPS form handler (Node 22+, zero npm dependencies)
// Runs behind Nginx at location = /api/contact with server-side Turnstile verification,
// unbundled PDPL 2026 consent logging (Law 91/2025/QH15), and optional webhook forwarding.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const PORT = Number(process.env.PORT || 8787);
const HOST = process.env.HOST || '127.0.0.1';
const DATA_DIR = process.env.DATA_DIR || '/var/lib/visakai-form-handler';
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || 'https://visak.ai';
const RECAPTCHA_SECRET_KEY = process.env.RECAPTCHA_SECRET_KEY || '';
const TURNSTILE_SECRET_KEY = process.env.TURNSTILE_SECRET_KEY || '';
const FORWARD_WEBHOOK_URL = process.env.FORWARD_WEBHOOK_URL || '';
const FORWARD_WEBHOOK_TOKEN = process.env.FORWARD_WEBHOOK_TOKEN || '';
const MAX_BODY_BYTES = 32 * 1024;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const hits = new Map();
function allowIp(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((ts) => now - ts < 60_000);
  if (arr.length >= 6) return false;
  arr.push(now);
  hits.set(ip, arr);
  return true;
}

function hashIp(ip) {
  const salt = process.env.IP_HASH_SALT || 'visakai-pdpl-2026';
  return crypto.createHash('sha256').update(`${salt}:${ip}`).digest('hex').slice(0, 24);
}

function sendJson(res, status, obj, origin) {
  const headers = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };
  if (origin && origin === ALLOWED_ORIGIN) {
    headers['Access-Control-Allow-Origin'] = ALLOWED_ORIGIN;
    headers['Vary'] = 'Origin';
  }
  res.writeHead(status, headers);
  res.end(JSON.stringify(obj));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY_BYTES) { reject(new Error('TOO_LARGE')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

fs.mkdirSync(DATA_DIR, { recursive: true });

http.createServer(async (req, res) => {
  const origin = req.headers.origin || '';
  if (req.method === 'GET' && req.url === '/healthz') return sendJson(res, 200, { status: 'ok' }, origin);
  if (req.method !== 'POST' || req.url !== '/api/contact') return sendJson(res, 404, { error: 'Not found' }, origin);

  const ip = String(req.headers['x-real-ip'] || req.socket.remoteAddress || 'unknown');
  if (!allowIp(ip)) return sendJson(res, 429, { error: 'Too many requests' }, origin);

  let data;
  try {
    data = JSON.parse(await readBody(req));
  } catch {
    return sendJson(res, 400, { error: 'Invalid JSON' }, origin);
  }

  if (data.website || data.fields?.website) return sendJson(res, 200, { ok: true }, origin);
  const name = String(data.fields?.name || '').trim();
  const email = String(data.fields?.email || '').trim();
  if (!name || name.length > 100 || !EMAIL_RE.test(email) || email.length > 320 || data.consent?.inquiry !== true) {
    return sendJson(res, 422, { error: 'Validation failed' }, origin);
  }

  if (RECAPTCHA_SECRET_KEY) {
    const vr = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ secret: RECAPTCHA_SECRET_KEY, response: String(data.recaptchaToken || ''), remoteip: ip })
    });
    const vj = await vr.json();
    if (!vj.success) return sendJson(res, 403, { error: 'reCAPTCHA failed' }, origin);
  } else if (TURNSTILE_SECRET_KEY) {
    const vr = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ secret: TURNSTILE_SECRET_KEY, response: String(data.turnstileToken || ''), remoteip: ip })
    });
    const vj = await vr.json();
    if (!vj.success) return sendJson(res, 403, { error: 'Turnstile failed' }, origin);
  }

  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  const record = {
    id,
    submitted_at_utc: now,
    locale: data.locale === 'vi' ? 'vi' : 'en',
    form_type: data.form === 'quote' ? 'quote' : 'contact',
    page_url: String(data.page || '').slice(0, 500),
    subject: String(data.subject || 'VISAKAI Inquiry').slice(0, 200),
    fields: data.fields,
    consent: {
      law: '91/2025/QH15',
      decree: '356/2025/ND-CP',
      policy_version: String(data.consent?.policy_version || '2026-12-01'),
      consent_inquiry: true,
      consent_marketing: Boolean(data.consent?.marketing),
      client_ip_hash: hashIp(ip)
    }
  };

  fs.appendFileSync(path.join(DATA_DIR, `pdpl-submissions-${now.slice(0, 7)}.jsonl`), JSON.stringify(record) + '\n', { mode: 0o600 });

  if (FORWARD_WEBHOOK_URL) {
    const headers = { 'Content-Type': 'application/json' };
    if (FORWARD_WEBHOOK_TOKEN) headers.Authorization = `Bearer ${FORWARD_WEBHOOK_TOKEN}`;
    fetch(FORWARD_WEBHOOK_URL, { method: 'POST', headers, body: JSON.stringify(record) }).catch(() => {});
  }

  return sendJson(res, 200, { ok: true, id }, origin);
}).listen(PORT, HOST, () => console.log(`visakai-form-handler listening on http://${HOST}:${PORT}`));
