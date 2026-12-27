---
title: Why post-quantum cryptography
description: What quantum computers break, why recorded traffic makes it urgent today, and what to change first.
sidebar: { label: Why it matters }
---

Most connections agree on their encryption keys with RSA or elliptic-curve cryptography. A large enough quantum computer could break both. No such computer is publicly known to exist, and nobody can say with certainty when one will.

The risk does not wait for it.

:::note[December 2026: authorities ask for more speed]
On 3 December, [NIST](https://www.nist.gov/pqc/nist-statement-implications-recent-research-cryptographic-security) asked organizations to "aggressively accelerate" the move to post-quantum cryptography. It remains confident in its post-quantum standards, and will soon publish an earlier end date for today's quantum-vulnerable algorithms.

Authorities in the US, UK, France, Germany and Australia made similar statements, and some also point to AI finding weaknesses in current algorithms. The US and Germany said there is no immediate, widespread threat. [FS-ISAC lists them all](https://www.fsisac.com/knowledge/pqc/preparing-the-enterprise-for-post-quantum-cryptography).
:::

## Harvest now, decrypt later

An attacker can record encrypted traffic today and store it. When a quantum computer can break the key exchange, the attacker decrypts the recording. Changing your configuration at that point does not help, because the traffic is already in their hands.

So the question is not only when quantum computers arrive. It is **how long your data must stay secret**. Medical records, identity data, contracts, designs and government information often stay sensitive for ten years or more.

## What breaks, and what does not

| Used for | Examples | Against a large quantum computer | What to do |
| :--- | :--- | :--- | :--- |
| Agreeing on keys | RSA key exchange, elliptic-curve Diffie-Hellman (ECDH), including X25519 | Broken, including for traffic recorded earlier | **Change first:** post-quantum hybrid key exchange, `X25519MLKEM768` |
| Signatures and certificates | RSA, ECDSA, EdDSA (Ed25519, Ed448) | Broken from then on, not backwards | Change next: ML-DSA, SLH-DSA |
| Encrypting data | AES-256 with authentication | Remains adequate | Keep it, protect its keys, and refuse data that was changed |

Encryption alone hides data but does not show whether someone changed it. That is why it needs authentication: built in, as with AES-GCM in TLS 1.3, or as a separate digital signature or message authentication code, as [PQC Agility does](../docs/concepts/#encrypt-then-sign-then-verify-before-decrypting).

Recording traffic does not let anyone forge a past login, so signatures are less urgent than key exchange. The exception is anything signed today that must still be trusted in many years, such as firmware and long-term records.

## Why post-quantum hybrid

`X25519MLKEM768` is a [post-quantum hybrid](/docs/concepts/#terms-we-use): it combines a well-tested classical method, X25519, with ML-KEM, the standard NIST published as FIPS 203. An attacker has to break both. It works with your existing certificates.

## The business case

Three numbers decide how urgent it is for you:

1. **How long your data must stay secret.** Ten years or more for medical, identity, legal and design data.
2. **How long your move will take.** Inventory, testing, partners, devices in the field and budgets: for most organizations, years.
3. **How long until a quantum computer can break today's key exchange.** Nobody knows.

If the first two together are longer than the third, data you send today is already at risk. Since the third is unknown and the first two are known to be long, the safe reading is to start now.

What it costs to wait, or to do it the short way:

| | Do nothing yet | Replace the algorithm, once | Build in the ability to change |
| :--- | :--- | :--- | :--- |
| Recorded traffic | Readable later | Protected from then on | Protected from then on |
| The next deadline or algorithm change | Everything at once, under time pressure | Another project: find every use, change code, test, release | A policy change and a planned key rotation |
| Audits and customers asking "where is your cryptography?" | No answer | A one-time answer | An inventory that stays current |

Regulators expect the last column. India's CERT-In asks organizations to "ensure cryptographic agility across applications, hardware, firmware, network devices and security solutions" ([advisory CIAD-2026-0063](https://www.cert-in.org.in/s2cMainServlet?pageid=PUBVLNOTES02&VLCODE=CIAD-2026-0063)), and [NIST IR 8547](https://csrc.nist.gov/pubs/ir/8547/final) deprecates today's public-key algorithms after 2030 and disallows them after 2035. Other options and their trade-offs are compared in [long-term options](../stay-protected/long-term-options/).

## Why the plan has to survive change

The dates keep moving. In December 2026 Microsoft moved its target for critical products to "hybrid cryptography", classical with post-quantum algorithms, from 2029 to the end of 2027. Algorithms will change again too, so replacing one fixed algorithm with another only postpones the problem. The ability to change algorithms by configuration is called **cryptographic agility**.

* [Protect Now](../protect-now/): stop harvest now, decrypt later on your connections
* [Stay Protected](../stay-protected/): protect the data itself, and keep the ability to change
* [Deadlines](./deadlines/): who expects what, and by when
