# AGENTS.md — VISAKAI Corporate Website Engineering Contract

## 1. Rule Precedence
1. Direct user instructions override file preferences, EXCEPT Safety, Vietnam PDPL 2026, Zero-Hallucination, and Media Privacy rules below.
2. Root `AGENTS.md` invariants always win.
3. Detailed operational handover for independent AI agents lives in `HANDOVER_FOR_AI_AGENTS.md` and `content-pipeline/EDITORIAL_PIPELINE.md`.

## 2. Grounded Corporate Facts (Never Invent or Alter Without User Approval)
- **Legal Entity**: `VISAKAI TECHNOLOGY JOINT STOCK COMPANY` / `CÔNG TY CỔ PHẦN CÔNG NGHỆ VISAKAI` (`VISAKAI JSC`)
- **Enterprise Registration No. (MST)**: `3703009989` (active since `2021-11-05`)
- **Legal Footer Button Label**: Exact text `LEGAL (THÔNG TIN PHÁP LÝ)` in both EN and VI.
- **Exact Offices (NO duplicate Registered Office rows; strictly English in `/en/`, strictly Vietnamese in `/vi/`)**:
  - **Visakai Headquarters** (`Trụ sở chính Visakai`):
    - EN: `424/11A Le Hong Phong Street, Phu Loi Ward, Ho Chi Minh City, Vietnam`
    - VI: `Số 424/11A, đường Lê Hồng Phong, Khu 4, Phường Phú Lợi, Thành phố Hồ Chí Minh, Việt Nam`
  - **Southern Branch Office** (`Văn phòng Chi nhánh phía Nam`):
    - EN: `8th Floor, 2Bis Nguyen Thi Minh Khai Street, District 1, Ho Chi Minh City, Vietnam`
    - VI: `Tầng 8, số 2Bis đường Nguyễn Thị Minh Khai, Quận 1, Thành phố Hồ Chí Minh, Việt Nam`
  - **Northern Branch Office** (`Văn phòng Chi nhánh phía Bắc`):
    - EN: `19th Floor, Heritage Tower, 677 Lac Long Quan Street, Tay Ho District, Hanoi, Vietnam`
    - VI: `Tầng 19, Tòa nhà Heritage Tower, số 677 đường Lạc Long Quân, Quận Tây Hồ, Hà Nội, Việt Nam`
- **Verified Public Pricing (VND, excl. VAT)**:
  - `VISAKAI Virt`: `650,000,000 VND / socket / year` (remote commissioning included)
  - `Onsite specialist commissioning`: `100,000,000 VND`
  - `VISAKAI Mail`: `1,600,000 VND / user / year` (volume tier `> 50,000` mailboxes)
  - `VISAKAI Storage`, `VISAKAI VDI`, `VISAKAI Link`: `On request` (`Theo yêu cầu`) linking to `/contact/`.
- **Never fabricate** client logos, testimonials, ISO/SOC2 certs, phone numbers, or employee/leadership portraits.

## 3. Media & Visual Hygiene Rules (Hard Invariants)
- **Zero faces / partial faces**: Never publish identifiable faces or face reflections in screens/glass.
- **Zero national flags**: Remove flags from interior/event photography.
- **Zero demo UI artifacts**: Strip `ATTACK: ON`, `ATTACK MODE`, `Attack Mode` tabs, slideshow timers/controls, `DEMO · SIMULATED DATA`, and Google Sites `(i)` overlays from all SOC/SOAR screenshots.
- **No forced cropping on UI screenshots**: `.media-card img` uses `object-fit: contain`.
- **Zero AI Design Slop** (`DESIGN.md`): no decorative CSS gradients, no dot/line background grids, no glassmorphism, no Inter/Montserrat; Light + Dark VISAKAI themes (`#0F1A3C`, `#2849C4`, `#C82333`, `#050A17`, `#6CCAEC`), self-hosted IBM Plex Sans & Mono (`latin` + `vietnamese` only).

## 4. Analytics, Anti-Spam & Security
- **Google Analytics 4**: Configured via `PUBLIC_GA4_ID` (loaded dynamically by `public/site.js` — ZERO inline `<script>` tags).
- **Google reCAPTCHA v2**: Configured via `PUBLIC_RECAPTCHA_SITE_KEY` (frontend) + `RECAPTCHA_SECRET_KEY` (server-side verification in `deploy/cloudflare-worker/contact-api.ts` and `deploy/form-handler/server.mjs`). Optional Cloudflare Turnstile fallback supported.
- **Strict CSP**: Maintained in `public/_headers` (0 inline scripts/styles; allows `googletagmanager.com`, `google-analytics.com`, `google.com`, `gstatic.com`, `recaptcha.google.com`).
- **Vietnam PDPL 2026** (Law 91/2025/QH15 & Decree 356/2025/ND-CP): Two separate, NEVER pre-checked consent checkboxes + auditable consent logging.

## 5. Content Collections & Locales
- Published locales: **`en` and `vi` ONLY** (zero `ru` locale anywhere, including `security.txt`; zero Cyrillic in built HTML).
- Collections:
  - `src/content/pages/{en,vi}/*.json` — Core corporate pages
  - `src/content/news/{en,vi}/*.md` — News & briefings (`NewsArticle` JSON-LD)
  - `src/content/articles/{en,vi}/*.md` — Technical articles (`TechArticle` JSON-LD)
- **Mandatory 1:1 Slug Parity**: Every EN news/article entry MUST have a matching VI entry with the identical `slug` for reciprocal `hreflang`.

## 6. Mandatory Verification Commands
- Recompile client JS after editing `src/scripts/site.ts`:
  `./node_modules/.bin/esbuild src/scripts/site.ts --bundle --minify --target=es2020 --outfile=public/site.js`
- Build: `npm run build` (requires Node >= 22.12)
- Full 12-module verification (zero-dependency Intel Mac compatible): `bash scripts/mac-test-suite.sh dist`
- Budgets: CSS <= 35 KB, JS <= 15 KB, 0 broken links/assets, 12/12 PASS.
