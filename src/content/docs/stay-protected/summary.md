---
title: Stay Protected on one page
description: Where you stand in five minutes, then the algorithms, modes, install lines, failure reasons and routines to keep at hand.
sidebar: { label: On one page }
---

Two parts: a checklist in the order of the [levels](../#a-path-in-levels), then the reference to keep open while you work. Each level reduces risk on its own, and levels 0 to 2 need no library. The reasons are on [Stay Protected](../).

## Where you stand

### Level 0 to 2: without the library

- [ ] **Protect Now is in place** and stays in place. [Protect Now on one page](../../protect-now/summary/)
- [ ] **Inventory:** every connection, key, certificate and sensitive data store, with its algorithms and owner. [Inventory (CBOM)](../../protect-now/inventory/)
- [ ] **Storage and backups are encrypted**, with keys in a KMS or HSM; backups checked too, not only the live database. [A path in levels](../#a-path-in-levels)
- [ ] **Your rules and dates are known:** the authorities that apply to you, and which dates are rules and which are proposals. [Deadlines](../../why-pqc/deadlines/) and your industry: [banking](../banking/), [healthcare](../healthcare/), [aerospace](../aerospace/), [defence](../defence/)

### Level 3: the most sensitive data

- [ ] **One first field chosen:** sensitive for years, used in few places, easy to test. [Which field first?](../#which-field-first)
- [ ] **A policy profile assigned** to each tenant, for the authorities that apply (the policy pack's profiles cover NIST, BSI, UK NCSC, Singapore CSA and MAS, and RBI). New keys are then checked against it. [Policy](../../docs/concepts/#policy)
- [ ] **Three database roles kept apart:** the application, provisioning, and policy administration; provisioning and policy only through a pipeline with a second person's approval. [What if someone changes the policy or key tables?](../../docs/concepts/#what-if-someone-changes-the-policy-or-key-tables)
- [ ] **TLS 1.3 to the database and the secrets store**, and the database accounts hardened. [Connections and pooling](../../docs/configuration/#connections-and-pooling), [Harden the database accounts](../../docs/configuration/#harden-the-database-accounts)
- [ ] **Failures handled:** retry once after `store_unavailable`, fix the configuration after `store_refused`, alert on `store_data_invalid`; the key cache on. [When something fails](../../docs/configuration/#when-something-fails)
- [ ] **Messages to partners signed and encrypted** where they need it. [Messages](../../docs/guides/messages/)

### Level 4: agility

- [ ] **A key rotation rehearsed** on that first field, with validation before cut-over. [Rotation](../../docs/guides/rotation/)
- [ ] **Policy evaluated after every policy change**, and its transition actions worked through and closed. [After a policy change](../../docs/guides/rotation/)
- [ ] **The audit chain checked** against signed checkpoints kept outside the database. [Signed audit checkpoints](../../docs/configuration/#signed-audit-checkpoints)
- [ ] **A live CBOM** of the keys and algorithms in use, exported regularly. [CBOM](../../docs/guides/cbom/)
- [ ] **TLS 1.2 is gone.**

## Reference

### Which algorithm does which job

| Job | Post-quantum choice | Security category | Classical one it replaces |
| :--- | :--- | :--- | :--- |
| Key exchange in TLS 1.3 | `X25519MLKEM768` (post-quantum hybrid) | 3 | X25519, P-256 |
| Key encapsulation | ML-KEM-768, ML-KEM-1024 ([FIPS 203](https://csrc.nist.gov/pubs/fips/203/final)) | 3, 5 | RSA, ECDH |
| Digital signature | ML-DSA-65, ML-DSA-87 ([FIPS 204](https://csrc.nist.gov/pubs/fips/204/final)); SLH-DSA, hash-based ([FIPS 205](https://csrc.nist.gov/pubs/fips/205/final)) | 3, 5 | RSA, ECDSA, Ed25519 |
| Encrypting the data itself | AES-256: already strong enough ([NIST IR 8547](https://csrc.nist.gov/pubs/ir/8547/final)) | 5 | Nothing to replace |
| Message authentication, blind index | HMAC-SHA512 ([FIPS 198-1](https://csrc.nist.gov/pubs/fips/198-1/final)) | | Nothing to replace |

Symmetric algorithms such as AES-256 are not the problem. The public-key algorithms that deliver and sign around them are. [Terms we use](../../docs/concepts/#terms-we-use)

### Three ways to encrypt a value

| Mode | Use it when | Key |
| :--- | :--- | :--- |
| **A**, purpose key | Most fields | One per purpose, such as `customer-data` |
| **B**, public-key envelope | Something must write data it may not read, such as a web form | A new data key per value, for the reader's public key |
| **C**, key per person | You must be able to erase one person's data | One per person; destroying it erases them |

Every value is encrypted, then signed or authenticated, and checked **before** it is decrypted. Each stored value records its key version. [Choosing a mode](../../docs/guides/modes/), [Concepts](../../docs/concepts/)

### Install

| Language | Install | Details |
| :--- | :--- | :--- |
| Rust | `pqc-agility-core = "@VERSION@"` and `pqc-agility-provider-aws-lc = "@VERSION@"` in `Cargo.toml` | [Rust](../../docs/rust/) |
| Node.js | `npm install @pqc-agility/pqc-agility@beta` (the core comes with it) | [Node.js](../../docs/node/) |
| PHP | `composer require pqc-agility/pqc-agility:^0.1@beta`, then `vendor/bin/pqca-install` | [PHP](../../docs/php/) |
| Java | `dev.pqcagility:pqc-agility:@VERSION@` and the native artifact for your platform, such as `pqc-agility-native-linux-x64-gnu` | [Java](../../docs/java/) |
| Python | Not on PyPI yet: install from GitHub | [Python](../../docs/python/) |

Every language runs on the same Rust core. Beta: for evaluation and prototypes, not production data yet. [Try it](../../docs/try-it/)

### When a call fails

| Reason | Do |
| :--- | :--- |
| `store_unavailable` | Repeat once after a short pause, such as 200 ms. Then report and alert |
| `store_busy` | Repeat later or queue the work. Under normal load, raise `<prefix>_POOL_MAX` |
| `store_conflict` | Repeat now |
| `store_refused` | Fix the configuration and alert. Repeating does not help |
| `store_data_invalid` | Treat as an integrity alert |

Keep the key cache on (`cache.key_ttl_seconds`, 300 by default): it carries you through short outages of the secrets store. [When something fails](../../docs/configuration/#when-something-fails)

### Change an algorithm

1. Add a key version under the new policy.
2. New values use it at once; old values stay readable.
3. Move old values in batches, and check them.
4. Retire the old version.

The application code stays the same. [Rotation](../../docs/guides/rotation/)

### Three roles, kept apart

| Role | May | Run by |
| :--- | :--- | :--- |
| Application | Read policy and key references, protect and open values | The application |
| Provisioning | Register keys | A pipeline, with a second person's approval |
| Policy | Change policy profiles | A pipeline, with a second person's approval |

Changes through the library go into a hash-chained audit log. Check it against [signed checkpoints](../../docs/configuration/#signed-audit-checkpoints) kept outside the database.

## Every quarter

* TLS logs: anything not post-quantum hybrid; every TLS 1.2 exception reviewed or ended.
* Policy evaluation: new findings, actions due, actions closed.
* Audit chain against the latest checkpoints.
* Inventory and [CBOM](../../docs/guides/cbom/) up to date.
* [Deadlines](../../why-pqc/deadlines/), your [industry](../#by-industry) and [privacy law](../privacy/): anything that moved from proposal to rule.

No library makes an organization compliant. It can provide the technical part; the assessment, procedures and responsibility stay with you.
