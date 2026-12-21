---
title: Banking and payments
description: Where post-quantum protection fits in banking and payments, and what remains with the organization.
---

**What needs long protection:** account and card data, payment messages, identity documents, credit histories.

## Do first

Make TLS 1.3 with hybrid key exchange the default at customer-facing edges and on partner links. Agree strict mode with payment partners where both sides support it. See [Protect Now](../../protect-now/).

## Then

| Need | What PQC Agility provides | What stays with you |
| :--- | :--- | :--- |
| Card numbers unreadable where stored (PCI DSS v4.x) | Encrypted fields, with search through keyed hashes | Key custody with split knowledge, scoping, the assessment |
| Changing algorithms without rewriting systems (recommended by RBI's Q-SAFE report) | Policy profiles and controlled key rotation | Governance, vendor disclosures |
| Knowing which cryptography is in use | A record of the algorithms and key versions behind stored values | Inventory of everything outside the library |
| Messages between organizations | Signed and encrypted envelopes, with replay protection | Agreements with each partner |

Dates from RBI, MAS and others are in the [deadlines table](../../why-pqc/deadlines/). Several are proposals and not yet in force.
