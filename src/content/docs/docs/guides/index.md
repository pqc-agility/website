---
title: Guides
description: Complete example programs for each workflow, run in CI against PostgreSQL.
---

Each guide explains one workflow and shows a complete program for it, in Rust, Python and PHP. The programs are the example programs of the [Rust](https://github.com/pqc-agility/pqc-agility-rust/tree/main/crates/pqc-agility-examples), [Python](https://github.com/pqc-agility/pqc-agility-python/tree/main/examples) and [PHP](https://github.com/pqc-agility/pqc-agility-php/tree/main/examples) repositories, shown here exactly as they are at the commit named on each page. CI runs every one of them against PostgreSQL 19 over TLS. Each program stops with an error if a result is wrong, or if something that should be refused is not.

* [Fields and search](./fields/): protect a field, find the row by its value, open it
* [Public-key envelope](./envelope/): a writer that cannot read back what it wrote
* [Erasure with retention](./erasure/): erase a person's data by destroying their key
* [Key rotation](./rotation/): move values to a new key version, with approval and checks
* [Files](./files/): large files, whole or by range
* [Messages between organizations](./messages/): signed, encrypted messages to a partner
* [Live CBOM](./cbom/): which algorithms protect which data
* [Algorithms without a database](./core/): ML-DSA-65 and ML-KEM-768 directly

Erasure and key rotation are in Rust only for now: Python and PHP reach the library through its C interface, which does not offer them yet. Python and PHP handle files in the `Core` form, with keys the application supplies.

:::note
The Rust examples use the `pqc-agility` crate (`Engine::from_config`, `Provisioning::from_config`), which is in the repository but not yet on crates.io. It will be on crates.io from the next beta. Until then, use it from the repository:

```toml
[dependencies]
pqc-agility = { git = "https://github.com/pqc-agility/pqc-agility-rust" }
```
:::

## How to run them

### Rust

You need Git, and Docker or nerdctl ([Rancher Desktop](https://rancherdesktop.io/) provides nerdctl). The script builds the examples in a container, starts PostgreSQL 19 with TLS, loads the schema and the policy pack, and runs each example as its own database user:

```sh
git clone --recurse-submodules https://github.com/pqc-agility/pqc-agility-rust
cd pqc-agility-rust
crates/pqc-agility-examples/run.sh                 # every example
RUNTIME=nerdctl crates/pqc-agility-examples/run.sh rotation
```

The database and its network are removed when the script ends. The example "Algorithms without a database" also runs on its own: `cargo run -p pqc-agility-examples --example core`.

### Python and PHP

Each repository has `examples/run.sh`, which starts PostgreSQL 19 with TLS in a container, runs each example as its own database user, and removes the container. You need Docker or nerdctl.

* Python: the package is not on PyPI yet. [Build it from source](../python/), then run `PQCA_LIBRARY=rust/target/debug/libpqc_agility.so examples/run.sh` in the repository.
* PHP: run `composer install` and `vendor/bin/pqca-install` in the repository (`0.1.0-beta.4`, the version on Packagist), then `examples/run.sh`.
