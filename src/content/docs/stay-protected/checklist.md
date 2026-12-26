---
title: Stay Protected, the checklist
description: The long-term steps on one page, each with a link to the details. Where do you stand in five minutes?
sidebar: { label: Checklist }
---

One line per step, in the order of the [levels](../#a-path-in-levels). Each level reduces risk on its own. Levels 0 to 2 need no library. Algorithms, install lines and failure reasons are on the [cheat sheet](../cheat-sheet/).

## Level 0 to 2: without the library

- [ ] **Protect Now is in place** and stays in place. [The Protect Now checklist](../../protect-now/checklist/)
- [ ] **Inventory:** every connection, key, certificate and sensitive data store, with its algorithms and owner. [Inventory (CBOM)](../../protect-now/inventory/)
- [ ] **Storage and backups are encrypted**, with keys in a KMS or HSM; backups checked too, not only the live database. [A path in levels](../#a-path-in-levels)
- [ ] **Your rules and dates are known:** the authorities that apply to you, and which dates are rules and which are proposals. [Deadlines](../../why-pqc/deadlines/) and your industry: [banking](../banking/), [healthcare](../healthcare/), [aerospace](../aerospace/), [defence](../defence/)

## Level 3: the most sensitive data

- [ ] **One first field chosen:** sensitive for years, used in few places, easy to test. [Which field first?](../#which-field-first)
- [ ] **A policy profile assigned** to each tenant, for the authorities that apply (the policy pack's profiles cover NIST, BSI, UK NCSC, Singapore CSA and MAS, and RBI). New keys are then checked against it. [Policy](../../docs/concepts/#policy)
- [ ] **Three database roles kept apart:** the application, provisioning, and policy administration; provisioning and policy only through a pipeline with a second person's approval. [What if someone changes the policy or key tables?](../../docs/concepts/#what-if-someone-changes-the-policy-or-key-tables)
- [ ] **TLS 1.3 to the database and the secrets store**, and the database accounts hardened. [Connections and pooling](../../docs/configuration/#connections-and-pooling), [Harden the database accounts](../../docs/configuration/#harden-the-database-accounts)
- [ ] **Failures handled:** retry once after `store_unavailable`, fix the configuration after `store_refused`, alert on `store_data_invalid`; the key cache on. [When something fails](../../docs/configuration/#when-something-fails)
- [ ] **Messages to partners signed and encrypted** where they need it. [Messages](../../docs/guides/messages/)

## Level 4: agility

- [ ] **A key rotation rehearsed** on that first field, with validation before cut-over. [Rotation](../../docs/guides/rotation/)
- [ ] **Policy evaluated after every policy change**, and its transition actions worked through and closed. [After a policy change](../../docs/guides/rotation/)
- [ ] **The audit chain checked** against signed checkpoints kept outside the database. [Signed audit checkpoints](../../docs/configuration/#signed-audit-checkpoints)
- [ ] **A live CBOM** of the keys and algorithms in use, exported regularly. [CBOM](../../docs/guides/cbom/)
- [ ] **TLS 1.2 is gone.**

## Every quarter

- [ ] The TLS logs: anything still not post-quantum hybrid, and every TLS 1.2 exception reviewed or ended.
- [ ] The policy evaluation: new findings, actions due, actions closed.
- [ ] The audit chain against the latest checkpoints.
- [ ] The inventory and CBOM brought up to date.
- [ ] The deadlines and your industry's rules: anything that changed from proposal to rule.

No library makes an organization compliant. It can provide the technical part; the assessment, procedures and responsibility stay with you.
