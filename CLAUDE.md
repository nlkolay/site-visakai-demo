# AGENTS.md — VisakAI Corporate Website Engineering Contract

## Rule Precedence
1. Direct user prompt instructions override file preferences, EXCEPT Safety, Vietnam PDPL 2026, and Anti-Hallucination rules below.
2. Root `AGENTS.md` invariants always win.
3. Scoped rules (`.claude/rules/seo-i18n.md`) and `DESIGN.md` govern UI, SEO, and i18n.

## Grounded Corporate Facts (Never Invent)
- Legal Entity: CÔNG TY CỔ PHẦN CÔNG NGHỆ VISAKAI / VISAKAI TECHNOLOGY JOINT STOCK COMPANY (VISAKAI JSC)
- Tax Code (MST): 3703009989 (active since 2021-11-05)
- Registered HCMC Address: Số 424/11A, đường Lê Hồng Phong, Khu 4, Phường Phú Lợi, TP. Hồ Chí Minh, Việt Nam
- Hanoi Representative Office: Opened 2026-07-10 at Hanoi Technology Exchange (Hanotex.vn) with BVA International Cooperation JSC
- Verified Public Initiatives: UAV interceptor drills (X1, X2, X3 with AI) jointly with VASA (July 2026); Russian-Vietnamese tech transfer.
- Never fabricate client logos, testimonials, ISO/SOC2 certs, phone numbers, or executive names. Log missing media in `MISSING_ASSETS.md`.

## Mandatory Commands
- `npm ci`
- `npx astro check`
- `npm run build`
- `npm run audit:seo`
- `bash scripts/mac-test-suite.sh` (zero-dependency Intel Mac verification)

## Hard Invariants
- Zero AI Design Slop (`DESIGN.md`): no gradients, no dot/line grids, no glassmorphism, no Inter/Montserrat, no `scenes.js`.
- Budgets: built CSS <= 35 KB, built client JS <= 15 KB, zero `latin-ext` fonts.
- SEO: crawlable root `/` (`x-default`), self-canonical, reciprocal `hreflang` (`en`, `vi`, `x-default`), zero `FAQPage` JSON-LD, RFC 9116 `security.txt`, `robots.txt` allowing `Googlebot`, `Bingbot`, `coccocbot`, `Yandex`.
- PDPL 2026 (Law 91/2025/QH15): separate unchecked consent checkboxes, auditable consent log, server-side Turnstile verification.
