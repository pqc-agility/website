---
title: About PQC Agility
description: What the project is, what works today, and what does not yet.
tableOfContents: false
---

PQC Agility is an open-source library and specification for protecting application data with post-quantum cryptography, and for changing algorithms later without rewriting applications.

## What works today

* Encrypted and signed database fields, files, log fields and messages
* Search on encrypted fields, and erasure of one person's data
* The NIST algorithms ML-KEM, ML-DSA and SLH-DSA, and hybrids with classical algorithms
* PostgreSQL, MySQL and MariaDB; Vault, OpenBao and AWS for keys
* Rust, on crates.io; PHP, on Packagist; and Python, built from source

Tests run against published NIST vectors, and the code that parses untrusted data is fuzzed.

## What does not exist yet

* An independent security review. We want one before version 1.0
* A Python package on PyPI
* Packages for Node.js, Java, Go and .NET
* A stable format: details may change before 1.0

**Good for evaluation, prototypes and planning today. Not for production data yet.**

## Who is behind it

PQC Agility is a personal open-source project by **Raghu Veer Dendukuri**, maintained in free time. Development started in December 2026, after research into post-quantum security. The approach builds on past experience with architecture, modernization, and authenticated encryption to protect data at rest and in transit. Raghu Veer's article [Extending HTTPS and TDE](https://www.raghuveer.page/extending-https-and-tde-application-managed-authenticated-encryption-and-cryptographic-agility-for-the-post-quantum-era/) explains the background.

It is built by a person with AI:

* **Raghu Veer** started the project with the first blueprint and its database tables, which he designed from earlier work experience. He sets the requirements, reviews the work and decides what is published, and is responsible for it.
* **Gemini models** were useful in developing that blueprint.
* **Claude models**, mostly through Claude Code, developed it further with him and wrote most of the code, tests and documentation.

AI can be wrong, so every code change is tested automatically, and the algorithms are checked against published NIST test vectors. An independent security review is still to come.

Anyone may use it, from startups to enterprises to non-profits. Questions are welcome on GitHub and are answered as time allows. There is no paid support or consulting.

## Open source

The code, the specification and this website are on [GitHub](https://github.com/pqc-agility) under the Apache 2.0 licence. [Contact](../contact/) explains how to reach us.
