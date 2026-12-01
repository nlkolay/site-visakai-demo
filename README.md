# VISAKAI Corporate Website (v2.0 — Astro 7.x)

Industrial B2B static + edge-API website for **VISAKAI Technology Joint Stock Company** (`MST 3703009989`), rebuilt from `visakai-site-v15` on **Astro 7.x**, **IBM Plex Sans / Mono** (`latin` + `vietnamese` only), **Pages CMS / Sveltia CMS**, **Cloudflare Workers Static Assets**, and **Vietnam PDPL 2026** compliance.

## Quick Commands

```bash
npm ci
npx astro check
npm run build
npm run audit:seo
```

## Autonomous Verification on Intel Mac (Zero Homebrew / Zero App Store)

```bash
bash scripts/mac-test-suite.sh
```

## Deployment Targets

- **GitHub Pages Demo (`site-visakai-demo`)**: Run `deploy-gh-pages-demo.sh` from macOS, or push to `main` (`.github/workflows/pages.yml` builds with Node 22 and deploys `dist/`).
- **Cloudflare Workers Static Assets (Production)**: Copy `deploy/cloudflare-worker/contact-api.ts` to `src/pages/api/contact.ts`, apply `migrations/0001_consents.sql` to D1, set secrets (`TURNSTILE_SECRET_KEY`, `RESEND_API_KEY`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`), and deploy via `wrangler.jsonc`.
- **Vietnam VPS (Strict Domestic Storage)**: Deploy `dist/` to `/var/www/visak.ai/current`, use `deploy/nginx.conf.example` and `deploy/form-handler/server.mjs`.
