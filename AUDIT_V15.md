# AUDIT_V15.md — Phase 0 Forensic Audit Summary (visakai-site-v15 -> Astro 7.x)

## Verified Legacy Defects Eliminated in v2.0 (Astro 7.x)

1. **CSS Layer-Cake Bloat**: 11 patch files (`base.css` + `v3.css`–`v13.css`, 166.1 KB built, 10 `backdrop-filter`, 71 `linear-gradient`, 34 `radial-gradient`, 61 `@keyframes`, 35 `!important`) replaced by 2 modular files (`src/styles/tokens.css` + `src/styles/global.css`) strictly adhering to `DESIGN.md` (< 12 KB minified).
2. **Unminified JS & Procedural Canvas Loops**: `app.js` + `scenes.js` (104.9 KB unminified, continuous `requestAnimationFrame` loops on every page) retired. Replaced by static accessible `<svg>` schematics (`src/components/Diagram.astro`) and minimal `src/scripts/site.ts` (< 4 KB minified).
3. **Typography & Font Subsets**: Replaced `Inter` + `Montserrat` + 152 KB `latin-ext` bloat with self-hosted `IBM Plex Sans` (400/500/600) + `IBM Plex Mono` (400/500), `latin` + `vietnamese` subsets ONLY.
4. **Root Redirect Trap**: Replaced 1,116-byte JS/meta auto-redirect stub in `dist/index.html` with a crawlable `x-default` language hub (`src/pages/index.astro`) + explicit `<a href>` switcher in every header.
5. **13 Fragmented i18n Files**: Consolidated into 28 Zod-validated JSON Content Collection entries (`src/content/pages/{en,vi}/*.json`) + `src/data/site.{en,vi}.json`, wired 1-to-1 to Pages CMS (`.pages.yml`) and Sveltia CMS (`public/admin/config.yml`).
6. **Vietnam PDPL 2026 & RFC 9116 Compliance**: Implemented two separate, unchecked consent checkboxes (`consent_inquiry` + optional `consent_marketing`), Cloudflare D1 consent migration (`migrations/0001_consents.sql`), Turnstile server-side verification, Resend + Telegram connectors, and valid RFC 9116 `public/.well-known/security.txt`.
