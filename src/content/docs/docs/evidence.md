---
title: Evidence
description: What PQC Agility claims about correctness, memory safety, security, speed and reliability, and the tests, measurements and data that back each claim, so you can check them yourself.
---

A library that protects your data should show, not tell. This page lists what we claim, and where to see it checked. Everything linked is public, and the tests and measurements run with one command, so you can repeat them on your own machines.

What this page is not: there has been no external audit or certification yet. The checks below are our own, and we say which ones run with every change and which ones we ran once.

## Correct results, in every language

| Claim | Evidence | How often |
| :--- | :--- | :--- |
| The stored formats and algorithms give the same results everywhere | [Conformance vectors](https://github.com/pqc-agility/spec/tree/main/conformance/vectors), checked by the Rust library and by the generators in the [spec's CI](https://github.com/pqc-agility/spec/actions/workflows/conformance.yml) | Every change |
| Each storage adapter behaves the same way | [Adapter scenarios](https://github.com/pqc-agility/spec/tree/main/conformance/adapters), run by the PostgreSQL and MySQL adapters (MySQL 8.4 and MariaDB 12.3) and the in-memory one in the [Rust CI](https://github.com/pqc-agility/pqc-agility-rust/actions/workflows/ci.yml) | Every change |
| Python and PHP run the same library as Rust | Both call the same C library; their tests protect and open fields, files and messages end to end, with PostgreSQL over TLS: [Python CI](https://github.com/pqc-agility/pqc-agility-python/actions/workflows/ci.yml), [PHP CI](https://github.com/pqc-agility/pqc-agility-php/actions/workflows/ci.yml) | Every change |
| Policy packs import and upgrade cleanly | [Policy pack checks](https://github.com/pqc-agility/spec/actions/workflows/policy-packs.yml), and each pack's upgrade from the earlier ones | Every change |
| A database created by an earlier release, once upgraded, matches a new one | [Upgrade-path test](https://github.com/pqc-agility/spec/blob/main/schema/postgresql/tests/upgrade_path.sh): tables, columns, constraints, indexes, views, functions, triggers, roles and every grant, on PostgreSQL, MySQL and MariaDB | Every change |

## Memory safety

| Claim | Evidence | How often |
| :--- | :--- | :--- |
| `unsafe` Rust appears only in the C interface | [A check](https://github.com/pqc-agility/pqc-agility-rust/blob/main/ci/check-unsafe.sh) that fails the build otherwise | Every change |
| Handles cannot be misused into a crash: copied, closed, forged or forked handles are refused | Handle numbers instead of memory addresses ([C ABI 2.0](https://github.com/pqc-agility/pqc-agility-rust/blob/main/crates/pqc-agility-ffi/include/pqc_agility.h)), and the handle tests of each package | Every change |
| The C interface reads, writes and frees memory correctly | Its tests, including the end-to-end tests with a database, run under Valgrind in the [Rust CI](https://github.com/pqc-agility/pqc-agility-rust/actions/workflows/ci.yml) | Every change |
| Python and PHP use the library without memory errors | Their tests and benchmarks under Valgrind ([Performance](../performance/#memory-safety-checks)) | Run on 24 December 2026 |
| Malformed input is rejected, never a crash | [Fuzzing](https://github.com/pqc-agility/pqc-agility-rust/actions/workflows/fuzz.yml) of the C interface, field and file opening, key import, policy packs, text decoding and message envelopes | Every change, and longer every week |
| Long runs find no crash, memory error or leak | [Five hours on each of the seven fuzz targets](https://github.com/pqc-agility/pqc-agility-rust/actions/runs/52547108388) under AddressSanitizer, on the `0.1.0-beta.13` code before its last change (one key change check per row during rotation, which no fuzz target reaches): over a billion inputs in all (from 12 million through the C interface to 392 million policy packs), none failed | Run on 29 December 2026, before the release |

## Security of the supply chain

| Claim | Evidence | How often |
| :--- | :--- | :--- |
| No dependency with a known vulnerability or an unexpected license | cargo-deny and cargo-audit in [supply-chain](https://github.com/pqc-agility/pqc-agility-rust/actions/workflows/supply-chain.yml), and OSV-Scanner in the Rust, Python and PHP repositories | Every change, and weekly |
| A bill of materials for every release | A CycloneDX SBOM from [supply-chain](https://github.com/pqc-agility/pqc-agility-rust/actions/workflows/supply-chain.yml), and SHA-256 checksums for every released library | Every release |
| The code is scanned for common weaknesses, and the project's practices rated | [CodeQL](https://github.com/pqc-agility/pqc-agility-rust/actions/workflows/codeql.yml) (Rust and Python repositories) and [OpenSSF Scorecard](https://github.com/pqc-agility/pqc-agility-rust/actions/workflows/scorecard.yml) | Weekly |
| Builds use what we reviewed | Actions pinned by commit; container images by version, some by digest; dependencies pinned, with lock files and hashes, and at least two weeks old before we take them | Every change |

## Speed and reliability

| Claim | Evidence | When |
| :--- | :--- | :--- |
| Thousands of protected fields a second, with each database | [Performance](../performance/): Rust from 1 to 256 threads, with PostgreSQL, MySQL and MariaDB over TLS | 21 to 24 December 2026 |
| Post-quantum TLS key exchange costs no measurable time | [The first call](../performance/#the-first-call-and-post-quantum-tls) with and without X25519MLKEM768 | 24 December 2026 |
| Python and PHP add little | [Python and PHP](../performance/#python-and-php), compared with Rust on the same machine | 24 December 2026 |
| It works inside PHP servers under load | [PHP servers under load](../performance/#php-servers-under-load): Swoole, Workerman, AMPHP, FrankenPHP and PHP-FPM | 24 December 2026 |
| It stays correct for hours and recovers from database restarts | [Eight hours without a break](../performance/#eight-hours-without-a-break), with every connection cut every 30 minutes; 30 minutes of Python and PHP | 22 and 24 December 2026 |
| It fails safely: no wrong value, a reason for every failure, no endless wait, recovery without a restart | [When something fails](../performance/#when-something-fails): the database, OpenBao and the network frozen, reset, cut off, delayed and restarted under load; a key rotation with every step under faults; Python and PHP | 24 December 2026 |

The scripts: [Rust](https://github.com/pqc-agility/pqc-agility-rust/tree/main/benchmarks), [Python](https://github.com/pqc-agility/pqc-agility-python/tree/main/benchmarks), [PHP](https://github.com/pqc-agility/pqc-agility-php/tree/main/benchmarks). Each records the versions it used.

## What is not covered yet

We list these so you can plan around them:

* **No external audit or certification.** All checks above are our own.
* **MySQL and MariaDB:** their standard images offer no post-quantum key exchange for TLS. See the [support matrix](../backend-support/).
* **Not yet measured:** RoadRunner; databases on another server across a real network (we added delay to a local one); a failover of a database cluster (we restarted single servers).
* **Python** is not yet on PyPI; install it from the repository.
