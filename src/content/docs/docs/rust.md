---
title: Rust
description: Add the PQC Agility crates to your Rust project from crates.io.
---

:::note
Version `0.1.0-beta.1` is on [crates.io](https://crates.io/crates/pqc-agility-core). It is a beta: good for evaluation and prototypes, not for production data yet. You need Rust 1.89 or later.
:::

## Add it to your project

```toml
[dependencies]
pqc-agility-core = "0.1.0-beta.1"
pqc-agility-provider-aws-lc = "0.1.0-beta.1"
```

API reference: [docs.rs/pqc-agility-core](https://docs.rs/pqc-agility-core/0.1.0-beta.1/). C libraries, checksums and signed build provenance are on the [release page](https://github.com/pqc-agility/pqc-agility-rust/releases/tag/v0.1.0-beta.1).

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

## Working examples

Until a full guide is here, the tests are the best examples:

* [Fields, search and rotation through the engine](https://github.com/pqc-agility/pqc-agility-rust/blob/main/crates/pqc-agility-provider-rustcrypto/tests/engine.rs)
* [Files](https://github.com/pqc-agility/pqc-agility-rust/blob/main/crates/pqc-agility-provider-rustcrypto/tests/engine_files.rs)
* [Messages between two organizations](https://github.com/pqc-agility/pqc-agility-rust/blob/main/crates/pqc-agility-provider-rustcrypto/tests/engine_wire.rs)
