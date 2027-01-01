---
title: About PQC Agility
description: What the project is, what works today, and what is planned.
tableOfContents: false
---

PQC Agility is an open-source library and specification for protecting application data with post-quantum cryptography, and for changing algorithms later without rewriting applications.

## What works today

* Encrypted and signed database fields, files, log fields and messages
* Search on encrypted fields, and erasure of one person's data, with legal holds and a hash-chained record of every step
* Signed checkpoints of the audit and erasure records, with a rule for how much each check must cover
* Times stored in UTC to the microsecond, with one IANA time zone for calendar dates (from version 0.2.0, which starts with a new database)
* The NIST algorithms ML-KEM, ML-DSA and SLH-DSA, and hybrids with classical algorithms
* Key rotation and algorithm changes through configuration, and an inventory of the cryptography in use (CBOM)
* PostgreSQL, MySQL and MariaDB; Vault, OpenBao and AWS for keys
* Rust, on crates.io; Java, on Maven Central; Node.js, on npm; PHP, on Packagist; and Python, installed from GitHub until it is on PyPI

Tests run against published NIST vectors, and the code that parses untrusted data is fuzzed.

## Planned

* Native backends, which use each language's own cryptography where it has it: Node.js first, then Java
* Packages for .NET, Go, C and C++ over the Rust core
* Python on PyPI
* An independent security review, then a stable format with version 1.0; until then, details may change

**Good for evaluation, prototypes and planning today. Not for production data yet.**

## Who is behind it

PQC Agility is a personal open-source project by **Raghuveer Dendukuri**. Post-quantum security is one of his areas of interest, and development started in December 2026 as a logical next step after he published [his article on the topic](https://www.raghuveer.page/extending-https-and-tde-application-managed-authenticated-encryption-and-cryptographic-agility-for-the-post-quantum-era/). The approach builds on past experience with architecture and modernization, and with authenticated encryption in application code that protected data at rest and in transit, as each project needed.

That work included managing the key lifecycle in code, keeping the code independent of the secret store (a secrets manager or HashiCorp Vault) and of the database (MySQL, MariaDB, PostgreSQL, MongoDB or a compatible cloud service), and storing ciphertext with its signature or MAC, even in SQLite. PQC Agility takes these ideas forward as a long-term baseline, with cryptographic agility for post-quantum algorithms.

The outcome is a result of human + AI effort. Gemini models were useful during the initial research, and Claude Code with the Opus model is used to develop the code, tests and documentation.

AI can be wrong, so every code change is tested automatically, and the algorithms are checked against published NIST test vectors. An independent security review is still to come.

Anyone may use it, from startups to enterprises to non-profits. Questions are welcome on GitHub and are answered as time allows.

## Open source

The code, the specification and this website are on [GitHub](https://github.com/pqc-agility) under the Apache 2.0 licence. [Contact](../contact/) explains how to reach us.
