---
title: Banking and payments
description: Where post-quantum protection fits in banking and payments, and what remains with the organization.
---

**What needs long protection:** account and card data, payment messages, identity documents, credit histories.

## Do first

Make TLS 1.3 with hybrid key exchange the default at customer-facing edges and on partner links. Agree strict mode with payment partners where both sides support it. See [Protect Now](../../protect-now/).

## Then

See [what every industry can use](../#what-every-industry-can-use) for the common part. In this industry, also consider:

| Need | What PQC Agility provides | What stays with you |
| :--- | :--- | :--- |
| Card numbers unreadable where stored (PCI DSS v4.x) | Encrypted fields. Search uses keyed hashes, which PCI DSS requires when card numbers are [hashed](https://www.pcisecuritystandards.org/faqs/1492/) | Key custody with split knowledge, scoping, the assessment |
| Readiness for RBI's Q-SAFE proposals (India), a committee report and not yet a rule | Policy profiles, key rotation, and a record of the algorithms behind stored values | Governance, vendor disclosures |

Dates from RBI, MAS and others are in the [deadlines table](../../why-pqc/deadlines/). Several are proposals and not yet in force.
