# HANDOVER_FOR_AI_AGENTS.md — Technical Handover for Continuing VISAKAI Website Development

This document is written for **any independent AI coding/content agent** (Claude Code, Gemini CLI, OpenAI Codex, Cursor, Aider, or CI/CD automation) taking over maintenance, analytics activation, or automated News & Articles publishing for **VISAKAI Technology JSC (`visak.ai`)**.

---

## 1. Architecture & Repository Map

- **Framework**: Astro `7.4.13` (static SSG output to `dist/`), TypeScript, Zod content validation, `@astrojs/sitemap`, `@astrojs/cloudflare` (optional).
- **Runtime Requirement**: Node.js `>= 22.12.0`.
- **Client JavaScript**: Authored in `src/scripts/site.ts`, bundled/minified to `public/site.js` (~6.8 KB) via `esbuild`. **Never add inline `<script>` or `<style>` tags** (enforced by CSP and test suite #7).
- **Key Directories**:
  - `src/data/site.{en,vi}.json` — Navigation, footer, 3 exact office addresses, form labels, quote calculator items.
  - `src/content/pages/{en,vi}/*.json` — 14 EN + 14 VI corporate pages.
  - `src/content/news/{en,vi}/*.md` — Markdown news collection (routes `/en/news/`, `/vi/news/`, `/en/news/[slug]/`, `/vi/news/[slug]/`).
  - `src/content/articles/{en,vi}/*.md` — Markdown technical articles collection (routes `/en/articles/`, `/vi/articles/`, `/en/articles/[slug]/`, `/vi/articles/[slug]/`).
  - `src/components/` — `Header.astro`, `Footer.astro`, `PageView.astro`, `FeedIndex.astro`, `FeedDetail.astro`, `ContactForm.astro`, `QuoteCalculator.astro`, `Diagram.astro`, `seo/BaseHead.astro`.
  - `public/media/*.webp` — 16 verified, flag-free, face-free, demo-free WebP images (~1.2 MB total).
  - `public/_headers` — Strict CSP + HSTS + cache headers for Cloudflare Pages/Workers.
  - `public/.well-known/security.txt` — RFC 9116 disclosure (`Preferred-Languages: en, vi` — NO `ru`).
  - `deploy/cloudflare-worker/contact-api.ts` — Production Cloudflare Worker `/api/contact` (reCAPTCHA/Turnstile verification + D1 PDPL 2026 log + Resend + Telegram).
  - `deploy/form-handler/server.mjs` — Self-hosted Vietnam VPS `/api/contact` (Node 22+, zero npm deps, reCAPTCHA/Turnstile + JSONL PDPL 2026 log).
  - `content-pipeline/sources.yaml` & `content-pipeline/EDITORIAL_PIPELINE.md` — Source registry and editorial rules for the automated News & Articles agent.
  - `.pages.yml` & `public/admin/config.yml` — Git-CMS configs (Pages CMS & Sveltia CMS) covering Pages, News, and Articles.
  - `scripts/mac-test-suite.sh` — 12-module autonomous verification suite (pure bash + Python 3 stdlib; runs on Intel Mac without Homebrew/App Store).

---

## 2. Activating Google Analytics 4 (GA4) & Google reCAPTCHA

Both GA4 and Google reCAPTCHA v2 are **already wired into the codebase** and stay dormant (zero third-party network calls) until environment variables are supplied at build time.

### Step A — Frontend Build Variables (`.env` or GitHub Actions Repository Variables)
```bash
PUBLIC_GA4_ID=G-XXXXXXXXXX
PUBLIC_RECAPTCHA_SITE_KEY=6LcXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
PUBLIC_FORM_ENDPOINT=https://visak.ai/api/contact
```
1. **`PUBLIC_GA4_ID`**: Passed via `<body data-ga4-id="...">` in `src/layouts/Layout.astro`. `public/site.js` validates `/^G-[A-Z0-9]+$/i`, dynamically loads `gtag/js`, sets `anonymize_ip: true`, and emits `generate_lead` on form submission.
2. **`PUBLIC_RECAPTCHA_SITE_KEY`**: Passed to `src/components/ContactForm.astro`, which renders `<div class="g-recaptcha" data-sitekey="..."></div>`. `public/site.js` dynamically loads `https://www.google.com/recaptcha/api.js?hl=en|vi`, requires a non-empty token before submission, and sends `recaptchaToken` in the JSON POST body.
3. **CSP**: `public/_headers` already whitelists `www.googletagmanager.com`, `www.google-analytics.com`, `region1.google-analytics.com`, `www.google.com`, `www.gstatic.com`, and `recaptcha.google.com` without `'unsafe-inline'`.

### Step B — Backend Secret (Cloudflare Worker or Vietnam VPS)
Set `RECAPTCHA_SECRET_KEY` (never `PUBLIC_`-prefixed):
- **Cloudflare Workers**: `wrangler secret put RECAPTCHA_SECRET_KEY` (verified in `deploy/cloudflare-worker/contact-api.ts`).
- **Vietnam VPS**: export `RECAPTCHA_SECRET_KEY=...` in systemd unit / `.env` (verified in `deploy/form-handler/server.mjs`).

---

## 3. Running the Automated News & Articles AI Agent

1. Read `content-pipeline/sources.yaml` and `content-pipeline/EDITORIAL_PIPELINE.md`.
2. For **`russian_sources`** (`workflowMode: translated_from_ru`):
   - Fetch new items, deduplicate by `sourceUrl`, translate/adapt into **both** EN (`src/content/<col>/en/<slug>.md`) and VI (`src/content/<col>/vi/<slug>.md`) with **identical slugs**.
   - Ensure **0 Cyrillic characters** remain anywhere in the generated Markdown.
3. For **`vietnamese_sources`** (`workflowMode: vietnamese_copywrite`):
   - Fetch new items, write an original Vietnamese editorial rewrite (no copy-paste), cite `sourceName` + `sourceUrl`, and create the paired EN file with the **identical slug**.
4. Cover images:
   - Reuse verified `media/*.webp` assets from `public/media/`, or add new WebP assets (`<= 1400px` wide) that strictly satisfy: **0 identifiable faces**, **0 national flags**, **0 demo UI buttons**.
5. Validate & publish:
   ```bash
   npm run build
   bash scripts/mac-test-suite.sh dist
   ```
   Only commit/open PR when `mac-test-suite.sh` exits `0` (`ALL 12 SUITES PASSED`).

---

## 4. Build, Test & Deploy Commands

```bash
# 1. Install dependencies (Node >= 22.12)
npm ci

# 2. If src/scripts/site.ts was edited, rebuild public/site.js first
./node_modules/.bin/esbuild src/scripts/site.ts --bundle --minify --target=es2020 --outfile=public/site.js

# 3. Build static site (default root / or GitHub Pages subpath)
npm run build
# For GitHub Pages demo under /site-visakai-demo/:
BASE_PATH=/site-visakai-demo/ SITE_URL=https://nlkolay.github.io npm run build

# 4. Run 12-module autonomous verification suite
bash scripts/mac-test-suite.sh dist
```

---

## 5. Non-Negotiable Quality Gates (Do Not Regress)

- **Zero Cyrillic** in any built HTML file under `dist/`.
- **Zero `ru` locale** in `hreflang`, `sitemap`, or `security.txt`.
- **Zero `TODO_HUMAN_ASSET`** comments in built HTML.
- **Exact 3 offices** (HQ, Southern Branch, Northern Branch) — English in `/en/`, Vietnamese in `/vi/`, no duplicate `Registered Office` line.
- **Exact Legal button**: `LEGAL (THÔNG TIN PHÁP LÝ)`.
- **Exact pricing**: `VISAKAI Virt` = `650,000,000 VND / socket / year` (incl. remote commissioning); Onsite commissioning = `100,000,000 VND`; `VISAKAI Mail` = `1,600,000 VND / user / year` (`> 50,000` mailboxes); `Storage`, `VDI`, `Link` = `On request` (`Theo yêu cầu`) linking to `/contact/`.
- **Budgets**: CSS `<= 35 KB`, JS `<= 15 KB`, min WCAG contrast `>= 4.5:1`.
