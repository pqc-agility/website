---
title: Make a cryptographic inventory (CBOM)
description: What a cryptographic bill of materials is, which tools find cryptography in which programming languages, and how to start.
sidebar: { label: Inventory (CBOM) }
---

You cannot change cryptography that you do not know about. A **cryptographic bill of materials (CBOM)** is a list of the cryptography you use: algorithms, keys, certificates and protocols, and where each one is. The common format is [CycloneDX](https://cyclonedx.org/capabilities/cbom/), version 1.6 or later.

You do not need a finished inventory to begin. Configure [post-quantum hybrid key exchange](/docs/concepts/#terms-we-use) on your public servers while you build the list.

## Start small

1. **Connections first.** List your public endpoints and [check each one](../#1-configure-your-server). No code scan is needed.
2. **One application next.** Scan the one that handles your most sensitive data.
3. **Add what scanners cannot know:** who owns it, how long the data must stay secret, and who can change it.
4. **Repeat it in CI**, so the list stays current.

## Which tool for which language

This table follows each project's own documentation in December 2026. These tools change quickly, so check their current coverage.

| Your code | Tools to consider |
| :--- | :--- |
| Java | [CBOMkit](https://github.com/cbomkit/cbomkit), [Cryptarium](https://cryptarium.dev/), [qScan](https://quantakrypto.com/tools/qscan), [xgrep](https://mondoo.com/xgrep/cbom) |
| Kotlin, Scala | [qScan](https://quantakrypto.com/tools/qscan), [xgrep](https://mondoo.com/xgrep/cbom) |
| C#, .NET | [CBOMkit](https://github.com/cbomkit/cbomkit), [cdxgen](https://cdxgen.github.io/cdxgen/), [qScan](https://quantakrypto.com/tools/qscan), [xgrep](https://mondoo.com/xgrep/cbom) |
| Python | [CBOMkit](https://github.com/cbomkit/cbomkit), [Cryptarium](https://cryptarium.dev/), [qScan](https://quantakrypto.com/tools/qscan), [xgrep](https://mondoo.com/xgrep/cbom) |
| JavaScript, TypeScript | [cdxgen](https://cdxgen.github.io/cdxgen/), [Cryptarium](https://cryptarium.dev/), [qScan](https://quantakrypto.com/tools/qscan), [xgrep](https://mondoo.com/xgrep/cbom) |
| Go | [cdxgen](https://cdxgen.github.io/cdxgen/), [Cryptarium](https://cryptarium.dev/), [qScan](https://quantakrypto.com/tools/qscan), [xgrep](https://mondoo.com/xgrep/cbom), [CBOMkit](https://github.com/cbomkit/cbomkit) (needs a special build) |
| C, C++ | [Cryptarium](https://cryptarium.dev/), [qScan](https://quantakrypto.com/tools/qscan), [CBOMkit](https://github.com/cbomkit/cbomkit) (needs a special build, partial) |
| PHP, Ruby, Rust, Swift, Dart, Elixir | [qScan](https://quantakrypto.com/tools/qscan), [xgrep](https://mondoo.com/xgrep/cbom) |

**Who makes them:** CBOMkit comes from the Post-Quantum Cryptography Alliance at the Linux Foundation, and began at IBM. cdxgen began in the OWASP CycloneDX community. Both are established. Cryptarium and qScan are young open-source projects. xgrep is a product of the company Mondoo, so check its licence terms.

**Already using SonarQube?** CBOMkit's scanner is also a plugin for it: [Sonar Cryptography](https://github.com/cbomkit/sonar-cryptography), also called CBOMkit-hyperion. Install it on your own SonarQube server and turn on its rules. Your normal scans of Java, Python and C# then also write a CBOM, and can report MD5 (Java and Python) and P-256 as issues. Check the SonarQube version it needs first. We have not tested the plugin ourselves.

**Commercial platforms** add dashboards, scheduled scans and support. Two examples are [Cryptagion](https://www.cryptagion.io/), which reads Python, JavaScript, Java, Go, C/C++ and C# and publishes its prices, and [Qelens](https://qelens.com/), which did not list its supported languages when we checked. We have no relationship with any vendor or project on this page.

## Beyond source code

| Where | How |
| :--- | :--- |
| Container images, certificates, key files | [CBOMkit-theia](https://github.com/cbomkit/cbomkit-theia), which is moving into CBOMkit |
| Live TLS connections | The check command on [Protect Now](../), or [testssl.sh](https://github.com/testssl/testssl.sh) |
| Cloud | The key, certificate and load balancer lists of your cloud provider |
| Databases, HSMs, network devices | Usually by hand, or from the vendor |
| Products and services you buy | Ask the vendor for a CBOM and a post-quantum roadmap |

Scan only systems you are allowed to test. To combine several CycloneDX files into one, use `cyclonedx merge` from the [CycloneDX CLI](https://github.com/CycloneDX/cyclonedx-cli).

## Test the scanner before you trust it

An empty report can mean "nothing found" or "nothing understood". So put a file with known cryptography in the project first, and check that the report lists it. Read the warnings too, and use two tools for important systems. Scanners also miss algorithms that are chosen by configuration while the program runs.

:::note[Using cdxgen with npm on Windows]
Use the full command, not the short `cbom` command. In version 13.9.0, npm on Windows starts `cbom` as plain `cdxgen`, so the cryptography options are not switched on and the report has no cryptography in it.

```bash
cdxgen --include-crypto --evidence --deep --spec-version 1.7 -o cbom.json ./my-app
```

With the full command, cdxgen found RSA, MD5, AES-256-GCM and SHA-256 in our JavaScript test file, with line numbers, and the RSA-2048 key of a test certificate.
:::

### What we saw in a small test

On 21 December 2026 we ran four free tools on one tiny program per language. Each program uses an RSA key, a P-256 key, AES-256-GCM and MD5. This is not a ranking: your code will give different results.

| Tool | Found | Good to know |
| :--- | :--- | :--- |
| CBOMkit 2.3.0 (GitHub Action) | Java 4 of 4, Python 3 of 4, Go 1 of 4 | Newer versions of the Action no longer scan Go |
| cdxgen 13.9.0 | JavaScript 4 of 4, C# 3 of 4, Go 0 of 4 | Its deeper Go analysis is a separate step, which we did not run |
| Cryptarium 0.3.0 | Python, Go and C 2 of 4, JavaScript 1 of 4, Java 0 of 4 | In Java it noticed the calls but did not name the algorithms |
| qScan 0.12.0 | Both public keys in Java, C#, Python, JavaScript, Go, PHP, Ruby and Rust; RSA only in C | It looks for public-key cryptography, so we did not count AES and MD5 |

None of them reported cryptography in a program that has none. You can read [the samples and the method](https://github.com/pqc-agility/cbom-tool-tests), or run the test yourself. We have not tested xgrep or the commercial platforms.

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

**The library can export this record as a CycloneDX 1.6 CBOM.** The Rust and PHP packages have it since version `0.1.0-beta.2`. For Python, it is in the source code. It contains no keys and no secret locations, and names tenants or servers only if you ask for them.

It covers only what goes through the library, so you still need scans for everything else.
