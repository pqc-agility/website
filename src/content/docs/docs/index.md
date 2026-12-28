---
title: Documentation
description: Guides for PQC Agility, its current status, and where the full specification lives.
sidebar: { label: Overview }
---

PQC Agility is a library that encrypts and signs application data with algorithms chosen by policy. One specification defines the formats, and each language gets its own package.

| Package | Status |
| :--- | :--- |
| [Rust](./rust/) | `@VERSION@`, on [crates.io](https://crates.io/crates/pqc-agility-core) |
| [Python](./python/) | `@PYTHON_VERSION@`, installed from GitHub with the core from its release. Release on PyPI planned |
| [PHP](./php/) | `@VERSION@`, on [Packagist](https://packagist.org/packages/pqc-agility/pqc-agility) |
| [Node.js](./node/) | `@VERSION@`, on [npm](https://www.npmjs.com/package/@pqc-agility/pqc-agility) |
| [Java](./java/) | `@VERSION@`, on [Maven Central](https://central.sonatype.com/artifact/dev.pqcagility/pqc-agility) |
| .NET, then Go | Planned, in that order |

**The same behaviour in every language.** Each package calls the same Rust core through its C library, so formats and results are identical. What a package checks on its own side, before a call, is fixed by the specification ([interface contracts, Section 4.6](https://github.com/pqc-agility/spec/blob/main/interfaces/contracts.md#46-inbound-port-the-c-abi)), and every package runs the same shared tests for it in CI. A request one language refuses, every language refuses, with the same reason and message.

## Start here

1. [Concepts](./concepts/): the ideas you need before the code
2. [Java](./java/), [Node.js](./node/), [PHP](./php/), [Python](./python/) or [Rust](./rust/)
3. [Guides](./guides/): a complete, tested program for each workflow
4. [Configuration](./configuration/), and what to expect for [performance](./performance/)
5. [Local environment](./local-environment/): PostgreSQL and OpenBao on your computer

## Reference

* [Specification and blueprint](https://github.com/pqc-agility/spec)
* [Configuration schema](../schemas/deployment-config-v1.schema.json)
* [Message envelope schema](../schemas/wire-envelope-v1.schema.json)
* [Policy data schema](../schemas/policy-data-pack-v1.schema.json)

These guides are a first version. Where they differ from the specification, the specification is right.
