paths:
  - "src/content/**/*"
  - "src/layouts/**/*"
  - "src/components/seo/**/*"
  - "src/pages/**/*"

# Scoped SEO, Copywriting & Localization Rules (EN + VI)

1. EN Anti-Cliché Blacklist: delve, underscore, showcase, tapestry, realm, groundbreaking, cutting-edge, seamless, robust, pivotal, vibrant, boasts, serves as a testament, evolving landscape, holistic, synergy, unlock the power, elevate your.
2. VI Anti-Cliché & Diacritics: full diacritics (dấu), ban repetitive "không chỉ... mà là..." and "không đơn thuần... mà còn...", preserve clean lowercase ASCII slugs.
3. Structured Data: JSON-LD must match visible HTML; synchronize `dateModified` with visible `lastUpdated`; NEVER emit `FAQPage` JSON-LD.
4. Media: semantic `<img>` with `width`, `height`, `alt`, or accessible static `<svg>` schematics; never hide core visuals in CSS `background-image`.
