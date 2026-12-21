---
title: Defence
description: Post-quantum planning where national algorithm suites apply.
---

Defence systems usually follow a national algorithm suite. **That suite decides, not this site.** The points below are for planning conversations.

## Know which rules apply

| Authority | Position on algorithms |
| :--- | :--- |
| NSA, CNSA 2.0 (US national security systems) | ML-KEM-1024 and ML-DSA-87. Hybrids are not required. Exclusive use by 2033 for most categories. [Source](https://media.defense.gov/2022/Sep/07/2003071836/-1/-1/0/CSI_CNSA_2.0_FAQ_.PDF) |
| BSI (Germany) | Post-quantum key establishment only together with a classical method. [Source](https://www.bsi.bund.de/EN/Themen/Unternehmen-und-Organisationen/Standards-und-Zertifizierung/Technische-Richtlinien/TR-nach-Thema-sortiert/tr02102/tr02102_node.html) |
| ANSSI (France) | Hybrid required in the first phases of the transition. [Source](https://messervices.cyber.gouv.fr/documents-guides/follow_up_position_paper_on_post_quantum_cryptography.pdf) |

`X25519MLKEM768`, the default in [Protect Now](../../protect-now/), uses ML-KEM-768. **It does not meet CNSA 2.0**, which specifies ML-KEM-1024. It suits business systems and suppliers outside that scope.

## Where PQC Agility stands

* It supports ML-KEM-1024 and ML-DSA-87. A ready-made CNSA 2.0 policy profile is planned and does not exist yet.
* It can require validated cryptographic modules and refuse to start without them.
* It is a beta without an independent review or any national approval. It is not suitable for classified information.
