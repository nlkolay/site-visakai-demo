// Lightweight zero-dependency form handler for visak.ai (Node 18+)
// Designed to run behind Nginx at location = /api/contact on a Vietnam-hosted Enterprise Linux server.
// Stores submissions and Law 91/2025/QH15 consent records locally in Vietnam and forwards alerts via webhook.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const PORT = Number(process.env.PORT || 8787);
const HOST = process.env.HOST || '127.0.0.1';
const DATA_DIR = process.env.DATA_DIR || '/var/lib/visakai-form-handler';
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || 'https://visak.ai';
const FORWARD_WEBHOOK_URL = process.env.FORWARD_WEBHOOK_URL || '';
const FORWARD_WEBHOOK_TOKEN = process.env.FORWARD_WEBHOOK_TOKEN || '';
const MAX_BODY_BYTES = 32 * 1024;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Simple in-memory rate limiter (complementing Nginx limit_req)
const hits = new Map();
function allowIp(ip) {
  const now = Date.now();
  const windowMs = 60_000;
  const maxReqs = 6;
  const arr = (hits.get(ip) || []).filter(ts => now - ts < windowMs);
  if (arr.length >= maxReqs) return false;
  arr.push(now);
  hits.set(ip, arr);
  if (hits.size > 5000) {
    for (const [k, v] of hits.entries()) if (!v.some(ts => now - ts < windowMs)) hits.delete(k);
  }
  return true;
}

function hashIp(ip) {
  const salt = process.env.IP_HASH_SALT || 'visakai-consent-log';
  return crypto.createHash('sha256').update(`${salt}:${ip}`).digest('hex').slice(0, 16);
}

function sendJson(res, status, obj, origin) {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  };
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
    req.on('data', chunk => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function validatePayload(data) {
  if (!data || typeof data !== 'object') return 'Invalid JSON payload';
  if (!['contact', 'quote'].includes(data.form)) return 'Unsupported form type';
  if (!['en', 'vi'].includes(data.lang)) return 'Unsupported language';
  const fields = data.fields && typeof data.fields === 'object' ? data.fields : {};
  const name = String(fields.name || '').trim();
  const email = String(fields.email || '').trim();
  if (!name || name.length > 200) return 'Invalid name';
  if (!EMAIL_RE.test(email) || email.length > 254) return 'Invalid email';
  if (String(data.message || '').length > 10000) return 'Message too long';
  return null;
}

async function forwardWebhook(record) {
  if (!FORWARD_WEBHOOK_URL) return { skipped: true };
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 8000);
  try {
    const headers = { 'Content-Type': 'application/json' };
    if (FORWARD_WEBHOOK_TOKEN) headers['Authorization'] = `Bearer ${FORWARD_WEBHOOK_TOKEN}`;
    const res = await fetch(FORWARD_WEBHOOK_URL, {
      method: 'POST',
      headers,
      body: JSON.stringify(record),
      signal: ac.signal
    });
    return { ok: res.ok, status: res.status };
  } finally {
    clearTimeout(timer);
  }
}

fs.mkdirSync(DATA_DIR, { recursive: true });

const server = http.createServer(async (req, res) => {
  const origin = req.headers.origin || '';
  if (req.method === 'OPTIONS' && req.url === '/api/contact') {
    if (origin === ALLOWED_ORIGIN) {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Accept',
        'Access-Control-Max-Age': '86400',
        'Vary': 'Origin'
      });
      res.end();
      return;
    }
    res.writeHead(403);
    res.end();
    return;
  }

  if (req.method === 'GET' && req.url === '/healthz') {
    return sendJson(res, 200, { status: 'ok' }, origin);
  }

  if (req.method !== 'POST' || req.url !== '/api/contact') {
    return sendJson(res, 404, { error: 'Not found' }, origin);
  }

  const ip = String(req.headers['x-real-ip'] || req.socket.remoteAddress || 'unknown');
  if (!allowIp(ip)) {
    return sendJson(res, 429, { error: 'Too many requests' }, origin);
  }

  let raw;
  try {
    raw = await readBody(req);
  } catch (err) {
    return sendJson(res, err.message === 'PAYLOAD_TOO_LARGE' ? 413 : 400, { error: 'Invalid request body' }, origin);
  }

  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return sendJson(res, 400, { error: 'Malformed JSON' }, origin);
  }

  // Silent drop if honeypot field was populated directly via API
  if (data.website || (data.fields && data.fields.website)) {
    return sendJson(res, 200, { ok: true }, origin);
  }

  const errMsg = validatePayload(data);
  if (errMsg) {
    return sendJson(res, 422, { error: errMsg }, origin);
  }

  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  const record = {
    id,
    received_at: now,
    form: data.form,
    lang: data.lang,
    page: String(data.page || '').slice(0, 500),
    subject: String(data.subject || '').slice(0, 300),
    message: String(data.message || ''),
    fields: data.fields,
    consent: {
      law: '91/2025/QH15',
      accepted_at: now,
      ip_hash: hashIp(ip)
    }
  };

  const monthFile = path.join(DATA_DIR, `submissions-${now.slice(0, 7)}.jsonl`);
  fs.appendFileSync(monthFile, JSON.stringify(record) + '\n', { mode: 0o600 });

  try {
    await forwardWebhook(record);
  } catch (err) {
    console.error(`[${now}] webhook forward failed for ${id}:`, err.message);
  }

  return sendJson(res, 200, { ok: true, id }, origin);
});

server.listen(PORT, HOST, () => {
  console.log(`visakai-form-handler listening on http://${HOST}:${PORT}`);
});
