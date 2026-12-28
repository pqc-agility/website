---
title: PQC Agility in 3 minutes
description: "For leaders and anyone new to it: the risk, the two steps, what PQC Agility is, what exists today, and how to start."
sidebar: { label: In 3 minutes }
tableOfContents: false
---

## The risk

Most encryption on the internet today relies on RSA or elliptic curves to agree on keys. A large quantum computer could break them. Nobody knows when one will exist, but an attacker does not have to wait: traffic recorded today can be decrypted later. Data that must stay secret for years (health, identity, financial, legal, design) is already exposed if it travels over connections that are not protected against this. [Why it matters](../why-pqc/)

Regulators have started to set dates, and they ask for more than a one-time change: the ability to change algorithms again, quickly. [Deadlines](../why-pqc/deadlines/)

## Two steps

| | 1. Protect Now | 2. Stay Protected |
| :--- | :--- | :--- |
| **What** | Turn on TLS 1.3 with post-quantum hybrid key exchange on every connection | Keep step 1, and protect sensitive data itself inside your applications, with algorithms chosen by policy |
| **Stops** | Recorded traffic being decrypted later | That, plus leaked databases, backups and logs revealing data, and changed data going unnoticed |
| **Effort** | Configuration of servers and clients; no code | Application changes, one field or service at a time |
| **Next algorithm change** | Configuration again, everywhere | A policy change and a planned key rotation; no code change |
| **Start with** | One server | One sensitive field in one service |

Step 1 needs no library and is worth doing now. [Protect Now](../protect-now/), [Stay Protected](../stay-protected/)

## What PQC Agility is

An open-source library and specification for step 2: cryptographic agility, not new cryptography. It does not implement the algorithms; those come from established libraries (AWS-LC, OpenSSL or RustCrypto, chosen in configuration). What it adds is everything around them: policy, keys, stored formats, migration and evidence. Applications call it to encrypt, sign and later check sensitive values; it never asks them to name an algorithm. Security teams choose algorithms in policy, and every stored value records which key protected it, so old and new values work side by side while you change.

* **Today:** version `@VERSION@`, a beta. One core, written in Rust, does this work for every language; packages for Java, Node.js and PHP call it, and so does Python, installed from GitHub until it is on PyPI. It works with PostgreSQL, MySQL and MariaDB, and keeps keys in HashiCorp Vault, OpenBao or AWS. Every change is checked against the test values NIST publishes for its algorithms.
* **Beta:** good for evaluation, prototypes and planning. Not for production data yet: an independent security review is still to come, and formats may change before version 1.0.
* **Not:** a certified product, or a service with support contracts. It is a personal open-source project, free to use under Apache 2.0, with questions answered on GitHub as time allows. [About](../about/)

## How to start

1. **This quarter:** list your connections, keys and sensitive data stores ([inventory](../protect-now/inventory/)), and turn on post-quantum hybrid key exchange on one server.
2. **Next:** pick one sensitive field with few code paths, and try the library on test data.
3. **Then:** decide which data must stay secret longest, and plan from there.

## By role

* **Architects:** [the long-term approach](../stay-protected/), then [adding policy](../docs/guides/policy/) and [choosing a mode](../docs/guides/modes/)
* **Developers:** [try it in 15 minutes](../docs/try-it/), then your language in the [documentation](../docs/)
* **Security, SRE and DevSecOps:** [inventory](../protect-now/inventory/), [key rotation](../docs/guides/rotation/), [live CBOM](../docs/guides/cbom/) and [evidence](../docs/evidence/)
* **Regulated sectors:** [banking](../stay-protected/banking/), [healthcare](../stay-protected/healthcare/), [critical infrastructure](../stay-protected/critical-infrastructure/), [privacy](../stay-protected/privacy/)
