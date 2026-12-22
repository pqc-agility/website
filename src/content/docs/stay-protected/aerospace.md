---
title: Aerospace
description: Post-quantum planning for systems and designs that stay in service for decades.
---

**What needs long protection:** designs, test data, maintenance records and supplier exchanges. Aircraft and spacecraft stay in service for decades, so systems designed now may well meet quantum computers during their lifetime.

These points are general engineering advice, not taken from an aerospace regulation. Check them against the rules for your programme.

## Do first

Make TLS 1.3 with [post-quantum hybrid key exchange](/docs/concepts/#terms-we-use) the default for design systems, supplier portals and ground systems. See [Protect Now](../../protect-now/).

## Plan early for signatures

Recorded traffic is the first concern in most industries. Here, signatures come close behind: equipment that checks a software signature may be hard to update later. Ask suppliers how the verification key and algorithm in each device can be replaced, and write the answer into new contracts.

## Then

See [what every industry can use](../#what-every-industry-can-use) for the common part. In this industry, also consider:

| Need | What PQC Agility provides | What stays with you |
| :--- | :--- | :--- |
| Design files shared with suppliers | Files encrypted and signed as a stream, checked before anything is released | Export control and access decisions |
| Records that must be proven unchanged years later | Signatures that stay with the record | Retention, and re-signing before an algorithm ages out |

PQC Agility is for ground and business applications. It is not certified for airborne software.
