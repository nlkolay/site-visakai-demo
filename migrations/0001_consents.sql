-- Vietnam Personal Data Protection Law No. 91/2025/QH15 (PDPL 2026)
-- Auditable consent & inquiry log for Cloudflare D1
CREATE TABLE IF NOT EXISTS pdpl_consents (
  id TEXT PRIMARY KEY,
  submitted_at_utc TEXT NOT NULL,
  locale TEXT NOT NULL CHECK (locale IN ('en', 'vi')),
  form_type TEXT NOT NULL CHECK (form_type IN ('contact', 'quote')),
  page_url TEXT NOT NULL,
  policy_version TEXT NOT NULL,
  consent_inquiry INTEGER NOT NULL CHECK (consent_inquiry = 1),
  consent_marketing INTEGER NOT NULL CHECK (consent_marketing IN (0, 1)),
  client_ip_hash TEXT NOT NULL,
  subject TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_pdpl_consents_submitted_at ON pdpl_consents (submitted_at_utc);
