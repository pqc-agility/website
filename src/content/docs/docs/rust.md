---
title: Rust
description: Use the PQC Agility crates from source until they are on crates.io.
---

:::note
The crates are not on crates.io yet; version `0.1.0-beta.1` is being prepared. You need Rust 1.89 or later.
:::

## Use it from Git

```toml
[dependencies]
pqc-agility-core = { git = "https://github.com/pqc-agility/pqc-agility-rust" }
pqc-agility-provider-aws-lc = { git = "https://github.com/pqc-agility/pqc-agility-rust" }
```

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
