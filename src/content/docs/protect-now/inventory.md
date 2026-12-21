---
title: Make a cryptographic inventory (CBOM)
description: What a cryptographic bill of materials is, which tools find cryptography in which programming languages, and how to start.
sidebar: { label: Inventory (CBOM) }
---

You cannot change cryptography that you do not know about. A **cryptographic bill of materials (CBOM)** is a list of the cryptography you use: algorithms, keys, certificates and protocols, and where each one is. The common format is [CycloneDX](https://cyclonedx.org/capabilities/cbom/), version 1.6 or later.

You do not need a finished inventory to begin. Configure hybrid key exchange on your public servers while you build the list.

## Start small

1. **Connections first.** List your public endpoints and [check each one](../#1-configure-your-server). No code scan is needed.
2. **One application next.** Scan the one that handles your most sensitive data.
3. **Add what scanners cannot know:** who owns it, how long the data must stay secret, and who can change it.
4. **Repeat it in CI**, so the list stays current.

## Which tool for which language

This table follows each project's own documentation in December 2026. These tools change quickly, so check their current coverage.

| Your code | Tools to consider |
| :--- | :--- |
| Java | [CBOMkit](https://github.com/cbomkit/cbomkit), [Cryptarium](https://github.com/sgoveia/cryptarium), [qScan](https://github.com/quantakrypto/pqc-tools), [xgrep](https://mondoo.com/xgrep/cbom) |
| Kotlin, Scala | qScan, xgrep |
| C#, .NET | CBOMkit, [cdxgen](https://github.com/cdxgen/cdxgen), qScan, xgrep |
| Python | CBOMkit, Cryptarium, qScan, xgrep |
| JavaScript, TypeScript | cdxgen, Cryptarium, qScan, xgrep |
| Go | cdxgen, Cryptarium, qScan, xgrep, CBOMkit (needs a special build) |
| C, C++ | Cryptarium, qScan, CBOMkit (needs a special build, partial) |
| PHP, Ruby, Rust, Swift, Dart, Elixir | qScan, xgrep |

**Who makes them:** CBOMkit comes from the Post-Quantum Cryptography Alliance at the Linux Foundation, and began at IBM. cdxgen began in the OWASP CycloneDX community. Both are established. Cryptarium and qScan are young open-source projects. xgrep is a product of the company Mondoo, so check its licence terms.

## Beyond source code

| Where | How |
| :--- | :--- |
| Container images, certificates, key files | [CBOMkit-theia](https://github.com/cbomkit/cbomkit-theia), which is moving into CBOMkit |
| Live TLS connections | The check command on [Protect Now](../), or [testssl.sh](https://github.com/testssl/testssl.sh) |
| Cloud | The key, certificate and load balancer lists of your cloud provider |
| Databases, HSMs, network devices | Usually by hand, or from the vendor |
| Products and services you buy | Ask the vendor for a CBOM and a post-quantum roadmap |

Scan only systems you are allowed to test. To combine several CycloneDX files into one, use `cyclonedx merge` from the [CycloneDX CLI](https://github.com/CycloneDX/cyclonedx-cli).

## Do not trust an empty report

An empty report can mean "nothing found" or "nothing understood". We saw this on 21 December 2026 with cdxgen 13.9.0 on Windows and a small JavaScript file that uses RSA, MD5, AES-256-GCM and HMAC-SHA-256:

* The short command, `cbom`, finished without an error and listed **no** cryptography.
* The full command below found the RSA, MD5, AES-256-GCM and SHA-256 use, with line numbers.

```bash
cdxgen --include-crypto --evidence --deep --spec-version 1.7 -o cbom.json ./my-app
```

The full command also found a test certificate and its RSA-2048 key, but it missed the RSA key generation in a small Python file.

So **test the scanner first**: put a file with known cryptography in the project, and check that the report lists it. Use two tools for important systems. Scanners also miss algorithms that are chosen by configuration while the program runs.

We have not tested the other tools on this page.

## What to record

The [RBI Q-SAFE report](https://www.rbi.org.in/scripts/PublicationReportDetails.aspx?UrlPage=&ID=1330) includes a detailed list of CBOM fields that is useful outside banking too. In short:

| Group | Examples |
| :--- | :--- |
| The system | Name, owner, vendor, how critical it is, how long its data must stay secret |
| The cryptography | Algorithm, key size, mode, library and version, certification |
| Its use | Protocol, certificate, where the keys are and how they are rotated |
| The risk | Vulnerable to quantum computers or not, and how easy it is to change |
| The plan | Priority, target algorithm, target date, status |

Sort by two questions: **how long must this data stay secret**, and **can its traffic be recorded today?** Start with the systems that score high on both.

## A live CBOM, with PQC Agility

A scan shows the cryptography on the day you ran it. PQC Agility already records which algorithm and key version protects each stored value, and which cryptographic modules each service uses. That record changes as your keys change.

**Exporting it as a CycloneDX CBOM is designed but not built yet.** Until then the information is in the library's own database tables. It covers only what goes through the library, so you still need scans for everything else.
