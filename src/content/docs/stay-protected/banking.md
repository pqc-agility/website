---
title: Banking and payments
description: Where post-quantum protection fits in banking and payments, and what remains with the organization.
---

**What needs long protection:** account and card data, payment messages, identity documents, credit histories.

## Do first

Make TLS 1.3 with [post-quantum hybrid key exchange](/docs/concepts/#terms-we-use) the default at customer-facing edges and on partner links. Agree strict mode with payment partners where both sides support it. See [Protect Now](../../protect-now/).

## Then

See [what every industry can use](../#what-every-industry-can-use) for the common part. In this industry, also consider:

| Need | What PQC Agility provides | What stays with you |
| :--- | :--- | :--- |
| Card numbers unreadable where stored (PCI DSS v4.x) | Encrypted fields. Search uses keyed hashes, which PCI DSS requires when card numbers are [hashed](https://www.pcisecuritystandards.org/faqs/1492/) | Key custody with split knowledge, scoping, the assessment |
| An up-to-date inventory of cipher suites and protocols in use ([PCI DSS v4.x](https://www.pcisecuritystandards.org/document_library/) requirement 12.3.3) | A record of the algorithms and key versions behind stored values | Everything outside the library: TLS, HSMs, certificates |
| Policy to change cryptography "on the basis of developments in cryptanalysis" (EU, DORA, [Delegated Regulation 2024/1774](https://eur-lex.europa.eu/eli/reg_del/2024/1774/oj), Article 6) | Policy profiles and controlled key rotation, so a change is configuration | The policy itself, and the register of certificates Article 7 asks for |
| Readiness for RBI's [Q-SAFE report](https://www.rbi.org.in/scripts/PublicationReportDetails.aspx?UrlPage=&ID=1330) (India) | Policy profiles, key rotation, and a record of the algorithms behind stored values | Governance, vendor disclosures |

The Q-SAFE report contains a committee's recommendations and is not yet a rule. It asks for a cryptographic inventory and crypto-agility, with steps by December 2027, 2028 and 2029.

PCI SSC's [statement of 8 December 2026](https://blog.pcisecuritystandards.org/pci-ssc-issues-statement-on-acceptable-cryptography) keeps its current cryptographic minimums but says the urgency of plans to migrate to post-quantum cryptography has increased. It points to requirement 12.3.3: keep an up-to-date inventory of cipher suites and protocols, and watch whether they remain viable.

FS-ISAC's [advisory of 18 December 2026](https://www.fsisac.com/knowledge/pqc/preparing-the-enterprise-for-post-quantum-cryptography) gives practical steps for financial firms. Like this site, it recommends TLS 1.3 as the default, and warns that TLS 1.3 alone is not quantum-resistant.

Dates from RBI, MAS and others are in the [deadlines table](../../why-pqc/deadlines/). Several are proposals and not yet in force. For customer data, see also [privacy and data protection](../privacy/).
