---
title: Healthcare
description: Protecting health records that stay sensitive for a lifetime.
---

**What needs long protection:** diagnoses, test results, genetic data, insurance and identity data. Much of it stays sensitive for a person's whole life, which makes recorded traffic a real concern today.

## Do first

Make TLS 1.3 with [post-quantum hybrid key exchange](/docs/concepts/#terms-we-use) the default between clinics, laboratories, insurers and cloud services. Medical devices that support only TLS 1.2 need a named owner, a separate network segment and an end date. See [Protect Now](../../protect-now/).

## Then

See [what every industry can use](../#what-every-industry-can-use) for the common part. In this industry, also consider:

| Need | What PQC Agility provides | What stays with you |
| :--- | :--- | :--- |
| Encryption in storage and in transit (HIPAA Security Rule, US) | Encrypted and signed fields and files | The risk assessment, access policies, business associate agreements |
| Erasing one person's data (GDPR) | A separate key per person, so destroying the key makes the data unreadable | Retention rules, lawful basis, handling requests |
| Staff who administer databases but should not read records | They see encrypted values | Who may use the application |

HIPAA lists encryption as [addressable](https://www.ecfr.gov/current/title-45/subtitle-A/subchapter-C/part-164/subpart-C/section-164.312). That does not mean optional: you assess it, then either implement it or document why not and use an equivalent measure where reasonable. A stricter rule, proposed in January 2025, would make encryption required. It is not final: the US regulatory agenda lists it as a long-term action, with final action [expected in July 2027](https://www.reginfo.gov/public/do/eAgendaViewRule?pubId=202510&RIN=0945-AA22).

Health data is personal data almost everywhere. See [privacy and data protection](../privacy/) for GDPR and India's DPDP rules.
