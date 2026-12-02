# VISAKAI News & Articles AI Agent Pipeline

This document specifies the exact workflow for an autonomous or human-in-the-loop AI agent that populates `/en/news/`, `/vi/news/`, `/en/articles/`, and `/vi/articles/`.

## 1. Two Supported Editorial Modes

### Mode A — `translated_from_ru` (Russian Source -> EN + VI)
1. Read enabled entries under `russian_sources` in `content-pipeline/sources.yaml`.
2. Deduplicate against existing `sourceUrl` and `slug` values across `src/content/news/` and `src/content/articles/`.
3. Produce **two** Markdown files with the **exact same ASCII slug** (`^[a-z0-9-]+$`):
   - English: `src/content/<collection>/en/<slug>.md`
   - Vietnamese: `src/content/<collection>/vi/<slug>.md`
4. Rules:
   - Zero Cyrillic characters anywhere in either file.
   - Preserve technical metrics, CVE IDs, standards (NIST FIPS 203/204, MITRE ATT&CK, ISO/IEC), and dates accurately.
   - Strip Russian-specific political framing or promotional fluff; maintain VISAKAI's calm engineering voice.

### Mode B — `vietnamese_copywrite` (Vietnamese Source -> VI Copywrite + EN Adaptation)
1. Read enabled entries under `vietnamese_sources` in `content-pipeline/sources.yaml`.
2. Write an **original Vietnamese editorial rewrite** (never copy-paste source paragraphs verbatim) tailored to Vietnam enterprise/public-sector CTOs and CISOs.
3. Produce the paired English version with the **exact same slug**.
4. Always populate `sourceName`, `sourceUrl`, `sourceLang: vi`, and `workflowMode: vietnamese_copywrite` in frontmatter.

## 2. Frontmatter Schema (Strictly Validated by Astro Zod)

```yaml
---
locale: en # or vi
slug: your-kebab-case-slug
title: "10 to 55 characters (<= 65 with " | VISAKAI"), factual engineering headline"
description: "50 to 170 characters meta description summarizing key takeaway."
publishedAt: "YYYY-MM-DD"
updatedAt: "YYYY-MM-DD" # optional
category: cybersecurity # company | cybersecurity | uav | infrastructure | policy | market
tags: ["soc", "pdpl-2026"]
sourceName: "Source Organization" # optional for original VISAKAI posts
sourceUrl: "https://..." # optional
sourceLang: vi # ru | vi | en (optional)
workflowMode: vietnamese_copywrite # translated_from_ru | vietnamese_copywrite | original
coverImage: media/visakai-soar-incident-screen.webp # optional; MUST exist in public/media/
coverAlt: "Descriptive alt text in page language"
author: "VISAKAI Editorial Team"
technicalReviewer: "VISAKAI Engineering Team" # articles only
readingMinutes: 5 # articles only
draft: false # set true to stage for human review before publishing
---
```

## 3. Mandatory Verification Before Commit / PR
Every automated run MUST execute and pass:
1. `npm run build` (Astro Zod validation + static generation)
2. `bash scripts/mac-test-suite.sh dist` (12/12 PASS — verifies 0 Cyrillic, 0 broken links/media, reciprocal `hreflang`, valid JSON-LD, strict CSP, CSS/JS budgets).
