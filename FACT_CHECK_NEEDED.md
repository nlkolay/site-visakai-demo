# FACT_CHECK_NEEDED.md — Human Sign-Off Checklist Before Production Go-Live

1. **Zalo OA Link (`src/data/site.vi.json`)**: Replace placeholder `https://zalo.me/visakai` with the official verified VISAKAI Zalo OA ID URL before launch.
2. **Corporate Phone & DPO Contact**: Confirm whether a public corporate phone number and dedicated Data Protection Officer email (currently `info@visak.ai`) should be added to `/legal/` and `/contact/`.
3. **Security Disclosure Alias (`public/.well-known/security.txt`)**: Verify `security@visak.ai` mailbox/forwarding is active and monitored by the SOC team; set calendar reminder 30 days before `2027-11-30`.
4. **IT Product Pricing (`src/data/site.{en,vi}.json` & `services.json`)**: Confirm monthly VND rates (`virt: 250k`, `storage: 290k`, `vdi: 690k`, `mail: 150k`, `link: 290k`) and scale claims (`9,000+ VDI users`, `1M mail cluster`).
5. **PDPL 2026 Legal Sign-Off**: Have Vietnamese legal counsel review `/en/legal/` and `/vi/legal/` against Law No. 91/2025/QH15 and Decree No. 356/2025/ND-CP, especially cross-border notification if Cloudflare/Resend is used instead of the Vietnam VPS handler.
