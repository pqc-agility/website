---
title: Rust
description: Add the PQC Agility crates to your Rust project from crates.io.
---

:::note
Version `@VERSION@` is on [crates.io](https://crates.io/crates/pqc-agility-core). It is a beta: good for evaluation and prototypes, not for production data yet.
:::

## What you need

* Rust 1.89 or later
* A C compiler, for `pqc-agility-provider-aws-lc` (aws-lc-rs builds its C code); on Windows no assembler is needed

## Install

```toml
[dependencies]
pqc-agility-core = "@VERSION@"
pqc-agility-provider-aws-lc = "@VERSION@"
```

API reference: [docs.rs/pqc-agility-core](https://docs.rs/pqc-agility-core/@VERSION@/). C libraries, checksums and signed build provenance are on the [release page](https://github.com/pqc-agility/pqc-agility-rust/releases/tag/v@VERSION@).

## The crates

| Crate | Purpose |
| :--- | :--- |
| `pqc-agility-core` | Formats, rules, policy and the engine |
| `pqc-agility-provider-aws-lc` | Cryptography from aws-lc-rs |
| `pqc-agility-provider-rustcrypto` | Cryptography from RustCrypto, including SLH-DSA |
| `pqc-agility-store-postgres`, `pqc-agility-store-mysql` | Keys and policy in PostgreSQL, MySQL or MariaDB |
| `pqc-agility-secrets-vault`, `pqc-agility-secrets-aws` | Key material in Vault, OpenBao or AWS Secrets Manager |
| `pqc-agility-keywrap-transit`, `pqc-agility-keywrap-awskms` | Wrapping keys in Vault Transit or AWS KMS |
| `pqc-agility-objectstore-s3` | Protected files in S3-compatible storage |

## First example

[Algorithms without a database](../guides/core/) signs and checks a message with ML-DSA-65 and agrees on a shared secret with ML-KEM-768, with no database: the shortest complete Rust program.

## Working examples

The [guides](../guides/) show a complete program for each workflow: fields and search, the public-key envelope, erasure, key rotation, files, messages between organizations, the live CBOM, and the algorithms on their own. CI runs every one of them against PostgreSQL.
