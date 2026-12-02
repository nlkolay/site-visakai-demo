// Production Cloudflare Worker API route for /api/contact.
// Copy to src/pages/api/contact.ts when building with DEPLOY_TARGET=cloudflare.
// Implements: Zod strict bounds, server-side Turnstile siteverify, D1 PDPL 2026 consent log,
// Resend email delivery (with mandatory User-Agent, Idempotency-Key, reply_to), and Telegram alert.

import type { APIRoute } from 'astro';
import { z } from 'zod';

export const prerender = false;

const ContactSchema = z.object({
  form: z.enum(['contact', 'quote']).default('contact'),
  locale: z.enum(['en', 'vi']).default('en'),
  page: z.string().max(500).default(''),
  subject: z.string().min(1).max(200),
  recaptchaToken: z.string().optional().default(''),
  turnstileToken: z.string().optional().default(''),
  fields: z.object({
    name: z.string().trim().min(1).max(100),
    organization: z.string().trim().max(150).optional().default(''),
    position: z.string().trim().max(120).optional().default(''),
    email: z.string().trim().email().max(320),
    phone: z.string().trim().max(40).optional().default(''),
    topic: z.string().trim().max(80).optional().default(''),
    message: z.string().trim().max(5000).optional().default('')
  }),
  consent: z.object({
    inquiry: z.literal(true),
    marketing: z.boolean().default(false),
    policy_version: z.string().max(32).default('2026-12-01')
  })
});

async function sha256Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 24);
}

export const POST: APIRoute = async ({ request, locals }) => {
  const env = (locals as unknown as { runtime?: { env?: Record<string, any> } }).runtime?.env || {};
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'Invalid JSON' }), { status: 400 });
  }

  const parsed = ContactSchema.safeParse(raw);
  if (!parsed.success) {
    return new Response(JSON.stringify({ ok: false, error: 'Validation failed' }), { status: 422 });
  }
  const data = parsed.data;

  // 1. Server-side Google reCAPTCHA (preferred) or Cloudflare Turnstile verification
  const recaptchaSecret = env.RECAPTCHA_SECRET_KEY as string | undefined;
  const turnstileSecret = env.TURNSTILE_SECRET_KEY as string | undefined;
  if (recaptchaSecret) {
    if (!data.recaptchaToken) {
      return new Response(JSON.stringify({ ok: false, error: 'Missing reCAPTCHA token' }), { status: 403 });
    }
    const vr = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ secret: recaptchaSecret, response: data.recaptchaToken, remoteip: ip })
    });
    const vj = await vr.json() as { success?: boolean };
    if (!vj.success) {
      return new Response(JSON.stringify({ ok: false, error: 'reCAPTCHA verification failed' }), { status: 403 });
    }
  } else if (turnstileSecret) {
    const verifyRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ secret: turnstileSecret, response: data.turnstileToken, remoteip: ip })
    });
    const verifyJson = await verifyRes.json() as { success?: boolean };
    if (!verifyJson.success) {
      return new Response(JSON.stringify({ ok: false, error: 'Anti-spam check failed' }), { status: 403 });
    }
  } else {
    return new Response(JSON.stringify({ ok: false, error: 'Server misconfigured: set RECAPTCHA_SECRET_KEY or TURNSTILE_SECRET_KEY' }), { status: 500 });
  }

  // 2. Auditable PDPL 2026 consent record in Cloudflare D1
  const id = crypto.randomUUID();
  const submittedAt = new Date().toISOString();
  const ipHash = await sha256Hex(`${env.IP_HASH_SALT || 'visakai-pdpl'}:${ip}`);

  if (env.CONSENT_DB) {
    await env.CONSENT_DB.prepare(
      `INSERT INTO pdpl_consents (id, submitted_at_utc, locale, form_type, page_url, policy_version, consent_inquiry, consent_marketing, client_ip_hash, subject)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind(
      id,
      submittedAt,
      data.locale,
      data.form,
      data.page,
      data.consent.policy_version,
      1,
      data.consent.marketing ? 1 : 0,
      ipHash,
      data.subject
    ).run();
  }

  // 3. Deliver via Resend + Telegram in parallel (Promise.allSettled prevents single-channel loss)
  const bodyLines = [
    `ID: ${id}`,
    `Locale: ${data.locale}`,
    `Name: ${data.fields.name}`,
    `Organization: ${data.fields.organization}`,
    `Position: ${data.fields.position}`,
    `Email: ${data.fields.email}`,
    `Phone: ${data.fields.phone}`,
    `Topic: ${data.fields.topic}`,
    `Marketing Opt-In: ${data.consent.marketing ? 'Yes' : 'No'}`,
    '',
    data.fields.message
  ].join('\n');

  const tasks: Promise<unknown>[] = [];

  if (env.RESEND_API_KEY && env.CONTACT_INBOX) {
    tasks.push(fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
        'User-Agent': 'visakai-site-worker/2.0',
        'Idempotency-Key': id
      },
      body: JSON.stringify({
        from: env.CONTACT_FROM || 'VISAKAI Website <noreply@mail.visak.ai>',
        to: [env.CONTACT_INBOX],
        reply_to: data.fields.email,
        subject: data.subject,
        text: bodyLines
      })
    }));
  }

  if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) {
    tasks.push(fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: env.TELEGRAM_CHAT_ID,
        text: `${data.subject}\n\n${bodyLines}`.slice(0, 3800)
      })
    }));
  }

  await Promise.allSettled(tasks);

  return new Response(JSON.stringify({ ok: true, id }), {
    status: 200,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
  });
};
