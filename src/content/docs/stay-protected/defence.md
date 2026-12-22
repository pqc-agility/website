---
title: Defence
description: Post-quantum planning where national algorithm suites apply.
---

Defence systems usually follow a national algorithm suite. **That suite decides, not this site.** The points below are for planning conversations.

## Know which rules apply

| Authority | Published position |
| :--- | :--- |
| NSA, CNSA 2.0 (US national security systems) | ML-KEM-1024 and ML-DSA-87. Hybrids are not required, and are not to be used on mission systems except where NSA recommends them. Exclusive use by 2033 for most categories, earlier for some. [Source](https://media.defense.gov/2022/Sep/07/2003071836/-1/-1/0/CSI_CNSA_2.0_FAQ_.PDF) |
| BSI (Germany), TR-02102-1, version 2026-01 | Recommends post-quantum key agreement only as a [post-quantum hybrid](/docs/concepts/#terms-we-use), combined with a classical method. [Source](https://www.bsi.bund.de/EN/Themen/Unternehmen-und-Organisationen/Standards-und-Zertifizierung/Technische-Richtlinien/TR-nach-Thema-sortiert/tr02102/tr02102_node.html) |
| ANSSI (France), position paper of December 2023 | Strongly emphasizes hybrids in the short and medium term. Optional for hash-based signatures such as SLH-DSA. [Source](https://messervices.cyber.gouv.fr/documents-guides/follow_up_position_paper_on_post_quantum_cryptography.pdf) |

Positions change. Read the current document before you decide. On 2 December 2026, NSA told owners of US national security systems to "immediately accelerate" the transition, as [summarized by FS-ISAC](https://www.fsisac.com/knowledge/pqc/preparing-the-enterprise-for-post-quantum-cryptography).

`X25519MLKEM768`, the default in [Protect Now](../../protect-now/), uses ML-KEM-768. **It does not meet CNSA 2.0**, which specifies ML-KEM-1024. It suits business systems and suppliers outside that scope.

## Where PQC Agility stands

* It supports ML-KEM-1024 and ML-DSA-87. A ready-made CNSA 2.0 policy profile is planned and does not exist yet.
* It can require validated cryptographic modules and refuse to start without them.
* It is a beta without an independent review or any national approval. It is not suitable for classified information.
