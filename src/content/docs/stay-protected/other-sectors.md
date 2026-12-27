---
title: Other digitized sectors
description: Where post-quantum planning starts in government, retail, insurance, education, software and other sectors.
---

Every sector that keeps data for years, or exchanges it with partners, has the same two steps: [Protect Now](../../protect-now/) for connections, then the data itself where it must stay secret or unchanged for long. What differs is what needs long protection and which rules apply. Sectors with their own page: [banking and payments](../banking/), [healthcare](../healthcare/), [critical infrastructure](../critical-infrastructure/), [aerospace](../aerospace/), [defence](../defence/).

| Sector | What needs long protection | Rules to check | Where PQC Agility fits |
| :--- | :--- | :--- | :--- |
| Government and public services | Citizen records, identity and tax data, case files, records kept for decades | National migration mandates and dates (United States, India, the EU and others on the [deadlines page](../../why-pqc/deadlines/)); privacy laws | Encrypted and signed fields; per-person erasure where the law allows it; messages between agencies |
| Retail and e-commerce | Customer accounts, addresses, order history, card data | [PCI DSS](../banking/) for card data; [privacy laws](../privacy/) | Encrypted customer fields with search; card-data inventory from the live CBOM |
| Insurance | Claims, health and financial details, policies running for decades | [Privacy laws](../privacy/); health data rules (see [healthcare](../healthcare/)); financial regulators | Encrypted and signed fields; key per person for erasure after retention ends |
| Education | Student records, grades, identity data, research data | [Privacy laws](../privacy/), including rules for minors' data | Encrypted fields; retention-aware erasure |
| Software and SaaS providers | Customer data of many tenants, API traffic, signing keys | Customers' own rules, passed on in contracts; [privacy laws](../privacy/) | Keys and policy per tenant; signed messages to and from customers; a CBOM to answer customers' questions |
| Legal and professional services | Contracts, case files, client identities | Professional secrecy rules; [privacy laws](../privacy/) | Encrypted documents and files; changed data detected |
| Media and telecom subscribers' data | Subscriber identities, call and location records | Telecom and [privacy laws](../privacy/); see also [critical infrastructure](../critical-infrastructure/) | Encrypted subscriber fields; messages between operators |

In India, CERT-In's [advisory CIAD-2026-0063](https://www.cert-in.org.in/s2cMainServlet?pageid=PUBVLNOTES02&VLCODE=CIAD-2026-0063) addresses organizations in general, not only critical infrastructure: an inventory, time-bound migration, and cryptographic agility. In the United States, CISA, NSA and NIST's [quantum-readiness factsheet](https://www.cisa.gov/resources-tools/resources/quantum-readiness-migration-post-quantum-cryptography) asks every organization for a roadmap and an inventory, and to engage its technology vendors.

Not sure where to start? [Long-term options compared](../long-term-options/) shows when a library is needed at all.
