---
locale: en
slug: pdpl-2026-soc-telemetry-architecture
title: "Designing SOC Telemetry Pipelines for Vietnam PDPL 2026"
description: "Architectural guidance for separating security telemetry from personal data under Vietnam Personal Data Protection Law No. 91/2025/QH15."
publishedAt: "2026-12-01"
updatedAt: "2026-12-02"
category: policy
tags: ["pdpl-2026", "soc", "siem", "compliance"]
workflowMode: original
coverImage: media/visakai-soar-incident-screen.webp
coverAlt: "VISAKAI SOAR incident #10631 attack route and automated containment"
author: "VISAKAI Cybersecurity Architecture Team"
technicalReviewer: "VISAKAI Engineering Team"
readingMinutes: 5
---

Vietnam's Personal Data Protection Law No. 91/2025/QH15 (PDPL 2026) and Decree 356/2025/ND-CP introduce strict obligations on data minimization, purpose limitation, and cross-border transfer impact assessments. For Security Operations Centers (SOCs) ingesting tens of thousands of events per second, compliance starts at the telemetry collector rather than the reporting layer.

## 1. Pseudonymize Identifiers at Ingest

Endpoint Detection and Response (EDR) agents, Active Directory logs, and VPN gateways routinely emit employee names, personal phone numbers, and workstation IPs. Normalizing and pseudonymizing personal identifiers before writing to long-term SIEM storage keeps incident correlation intact while reducing personal data exposure.

## 2. Keep Hot Storage Within Vietnam Jurisdiction

For regulated sectors (banking, telecom, critical infrastructure), hosting primary SIEM/SOAR nodes inside Tier III Vietnam data centers simplifies auditability and avoids unnecessary cross-border transfer filings for routine security logs.

## 3. Separate Operational Playbooks from Access Rights

Automated SOAR containment playbooks (host isolation, token revocation, firewall blackholing) should operate on asset IDs and network indicators without exposing raw HR attributes to L1 analysts.
