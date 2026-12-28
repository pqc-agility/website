---
title: Guides
description: Complete example programs for each workflow, run in CI against PostgreSQL.
---

Each guide explains one workflow and shows a complete program for it, in Rust, Python, PHP, Node.js and Java. The programs are the example programs of the [Rust](https://github.com/pqc-agility/pqc-agility-rust/tree/main/crates/pqc-agility-examples), [Python](https://github.com/pqc-agility/pqc-agility-python/tree/main/examples), [PHP](https://github.com/pqc-agility/pqc-agility-php/tree/main/examples), [Node.js](https://github.com/pqc-agility/pqc-agility-node/tree/main/examples) and [Java](https://github.com/pqc-agility/pqc-agility-java/tree/main/examples) repositories, shown here exactly as they are at the commit named on each page. CI runs every one of them against PostgreSQL 19 over TLS. Each program stops with an error if a result is wrong, or if something that should be refused is not.

* [Adding policy](./policy/): profiles, key labels, key versions and field policies, in order; why code names no algorithm
* [Choosing a mode](./modes/): Modes A, B and C compared and combined, with worked architectures
* [Storing protected values](./storage/): new columns for new tables, an envelope table for existing ones
* [Fields and search](./fields/): protect a field, find the row by its value, open it
* [Public-key envelope](./envelope/): a writer that cannot read back what it wrote
* [Erasure with retention](./erasure/): erase a person's data by destroying their key
* [Key rotation](./rotation/): move values to a new key version, with approval and checks
* [Files](./files/): large files, whole or by range
* [Messages between organizations](./messages/): signed, encrypted messages to a partner
* [Live CBOM](./cbom/): which algorithms protect which data
* [Algorithms without a database](./core/): ML-DSA-65 and ML-KEM-768 directly

Python, PHP, Node.js and Java handle files in the `Core` form, with keys the application supplies.

When a call fails, its reason code says what to do: see [When something fails](../configuration/#when-something-fails). In short, `invalid_request` means the call itself needs correcting, `invalid_input` means a value, an environment variable or a table it needs is missing or unusable, and `invalid_config` means the configuration file needs correcting.

The Rust examples use the [`pqc-agility`](https://crates.io/crates/pqc-agility) crate (`Engine::from_config`, `Provisioning::from_config`).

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

### Python, PHP, Node.js and Java

Each repository has `examples/run.sh`, which starts PostgreSQL 19 with TLS in a container, runs each example as its own database user, and removes the container. You need Git, Docker or nerdctl, and the language itself on your computer (Python, PHP, Node.js or Java): the examples run there, only the database runs in a container. They run in CI on Linux; on Windows, run them from Git Bash or WSL 2.

* Python: in a clone with submodules, with the package's test requirements installed (see [Build from source](../python/#build-from-source)), run `PQCA_LIBRARY=/path/to/libpqc_agility.so examples/run.sh`. The library is the one from the [Rust release](../python/#install), or your own build.
* PHP: run `composer install` and `vendor/bin/pqca-install` in the repository (`@VERSION@`, the version on Packagist), then `examples/run.sh`.
* Node.js: in a clone with submodules, run `npm ci --ignore-scripts` and `node bin/pqca-install.js` (`@VERSION@`, the version on npm), then `PQCA_LIBRARY=lib/native/libpqc_agility.so examples/run.sh` (`.dylib` on macOS).
* Java: in a clone with submodules, with Java 17 or later, run `PQCA_LIBRARY=/path/to/libpqc_agility.so examples/run.sh`. The library is in the C archive for your platform on the [Rust core's release page](https://github.com/pqc-agility/pqc-agility-rust/releases/tag/v@VERSION@) (check it against `SHA256SUMS`), or build it with `cargo build -p pqc-agility-ffi` in the `rust` folder. Gradle comes with the repository.
