---
title: Long-term options compared
description: Ways to stay protected as algorithms and deadlines change, with their pros and cons, and when you do not need a library.
---

Nobody, regulators included, can say how long a given algorithm will stay safe once large quantum computers exist, or as attacks improve. So the long-term question is not "which algorithm?" but "how will we change the next one?". There is no silver bullet. Most organizations combine several of the options below.

## The options

| Option | What it means | Pros | Cons |
| :--- | :--- | :--- | :--- |
| **Replace the algorithm each time** | Find every use, change code and configuration, test, release. What most organizations do today | No new components | A project at every deadline; uses are missed; hard to prove what runs where |
| **Leave it to the platforms** | Managed TLS, cloud key management (KMS), database and disk encryption: the provider changes algorithms for you | Little effort; often the fastest start | Covers connections and disks, not a stolen database password, a curious administrator or a changed value; you follow the provider's schedule |
| **A central encryption service** | Applications call "encrypt" and "decrypt" on a service (for example Vault or OpenBao Transit, or a cloud KMS API) without naming an algorithm | Algorithms change in one place; keys never leave the service | A network call for every value; the service must be available, sized and secured; search and per-person erasure are left to you |
| **Agility inside the application** | A library such as PQC Agility: policy chooses algorithms, every stored value records its key version, rotation moves data to new keys | Protects the data itself, whatever stores or carries it; algorithms change by policy; old and new values side by side during a change | Code changes once, for the fields, files and messages you choose; keys and policy to operate |
| **Keep less, erase on time** | Do not store what you do not need; delete when retention ends; erase one person's data with their key | Data you do not keep needs no protection; often the cheapest step | Needs retention rules and the discipline to apply them |
| **Trust anchors kept apart from the data** | Signatures or keyed hashes of records in an append-only store; the personal data in an erasable database | Integrity is provable on its own; erasing data never means rewriting the append-only store | Two stores to keep consistent; the anchors need long-lived algorithms and their own renewal plan (below) |
| **Quantum key distribution (QKD)** | Keys agreed over a quantum channel with special hardware | Security from physics, for the key exchange itself | Niche use only: special hardware, no authentication of its own, not yet mature from a security point of view, according to national agencies (below) |

**When you do not need a library:** if the platforms cover your threats (connections and disks), nobody with database access should be kept from reading, and you need neither per-person erasure nor proof that values were not changed, then [Protect Now](../../protect-now/) and managed key services are enough. Revisit that when your data or your regulators change.

## Trust anchors kept apart from the data

The pattern: the data that may need to be erased sits in an ordinary database; a signature or a keyed hash of each record sits in an append-only store, such as an audit log or a ledger. Anyone can later check that a record is unchanged, and erasing the record does not touch the append-only store. Raghuveer Dendukuri described this for blockchain applications and the GDPR in [How SQL and NoSQL databases enable blockchain applications to become GDPR compliant](https://www.raghuveer.page/how-sql-nosql-databases-enable-blockchain-applications-to-become-gdpr-compliant/) (2018, updated 2023).

Conventions that make it hold up over years:

* **Never a plain hash of guessable data.** A hash of a name, a phone number or a date of birth can be found by trying values, so it is still personal data. Use a keyed hash (HMAC) or a signature; destroying the key then makes the anchor meaningless. PQC Agility's blind indexes work this way.
* **Long-lived algorithms for long-lived anchors:** SHA-384 or SHA-512, and post-quantum signatures (ML-DSA, or the hash-based SLH-DSA). A classical signature (RSA, ECDSA, Ed25519) made today can be forged once quantum computers exist.
* **Plan to renew the anchors.** Before an algorithm weakens, add new anchors over the old ones with a stronger algorithm, so the old proof stays valid. This is standardized for archives as Evidence Records ([RFC 4998](https://www.rfc-editor.org/rfc/rfc4998.html)): cryptographic agility for integrity.
* **Know what each anchor proves:** that a record is unchanged, not that it is true or that its writer was allowed to write it.

What PQC Agility already provides for this pattern: every stored value is signed and its signature checked before decryption; the audit log is a hash chain with signed checkpoints that you keep elsewhere; a key per person (Mode C) makes erasure possible even where copies remain; retention rules and legal holds decide when erasure may happen. Algorithms, where checkpoints are kept, and how long data is retained are configuration, not code.

## Why not quantum key distribution instead

The national cybersecurity agencies of France, Germany, the Netherlands and Sweden concluded in a [joint position paper](https://www.bsi.bund.de/SharedDocs/Downloads/EN/BSI/Crypto/Quantum_Positionspapier.html) (January 2024) that QKD "can however currently only be used in practice in some niche use cases" and "is not yet sufficiently mature from a security perspective", and that "the clear priorities should therefore be the migration to post-quantum cryptography and/or the adoption of symmetric keying". The UK's NCSC [states](https://www.ncsc.gov.uk/whitepaper/quantum-security-technologies) that "QKD does not provide authentication, nor do any other quantum techniques" and that "PQC is the best mitigation to the threat to cryptography from quantum computers".

## Choosing

* Start with [Protect Now](../../protect-now/): it is needed whatever you choose next.
* Keep less, and set retention rules: it reduces every other cost.
* Use platform encryption for disks and backups.
* Add agility inside the application for the data that must stay secret and unchanged for years, or must be erasable per person. [Stay Protected](../) shows how, one field at a time.
