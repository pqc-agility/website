---
title: Node.js
description: Install PQC Agility for Node.js with npm and run a first example.
---

:::note
Version `@VERSION@` is on [npm](https://www.npmjs.com/package/@pqc-agility/pqc-agility), published with provenance. It is a beta: good for evaluation and prototypes, not for production data yet.
:::

## What you need

* Node.js 24 or 26
* Linux (x86-64 or ARM64) with glibc 2.28 or later, or Alpine Linux; macOS (x86-64 or ARM64); or Windows (x86-64)

No compiler: the package calls the Rust core's C library through [Koffi](https://koffi.dev/).

## Install

```bash
npm install @pqc-agility/pqc-agility@beta
```

That is all. The Rust core's C library comes with it: npm adds the package for your platform, such as `@pqc-agility/pqc-agility-linux-x64-gnu`, and installs only the one that matches the machine. Each is built from the Rust core's release after checking its SHA-256, and published with provenance. No install scripts run.

Recent npm versions may warn that `koffi` has an install script not covered by `allowScripts`. You need not approve it: Koffi's binary comes in its own prebuilt package, which npm installs like ours.

If optional dependencies are left out (`--omit=optional`), or npm cannot reach the platform package, run `npx pqca-install`: it downloads the library from the Rust core's release and checks its SHA-256 first. Without network access to GitHub, download the archive another way and run `npx pqca-install --from <file>`; `npx pqca-install --url` prints the address and the expected SHA-256.

## First example

This makes an ML-DSA-65 key, signs a message and checks the signature. It needs no database.

```js title="sign.mjs"
import { Core } from "@pqc-agility/pqc-agility";

using core = new Core({ config_version: 1, profile: "development", io: "native" });
const [privateKey, publicKey] = core.generateKey("ML-DSA-65");
const signature = core.sign("ML-DSA-65", privateKey, "Hello");

console.log(core.verify("ML-DSA-65", publicKey, "Hello", signature));   // true
console.log(core.verify("ML-DSA-65", publicKey, "Changed", signature)); // false
```

```bash
node sign.mjs
```

## Working examples

The [guides](../guides/) show a complete Node.js program for each workflow: fields and search, the public-key envelope, erasure, key rotation, messages between organizations, the live CBOM, files, and the algorithms on their own. CI runs every one of them against PostgreSQL. In the [repository](https://github.com/pqc-agility/pqc-agility-node), run them with `examples/run.sh`.

## In applications

* **Express, Fastify, Nest:** open one `Engine` when the process starts and pass it to your routes; close it on shutdown (`await engine.close()`). Express 5 and Fastify send a rejected `PqcaError` to the error handler, so a tampered value can become a 422 response with its `reason`.
* **Reading the stored form back with `pg`:** `pg` returns a `bigint` column as a string, and the library refuses a string `key_version` (`invalid_request: key_version must be an unsigned integer`). Convert it: `key_version: Number(row.key_version)`. Key versions stay far below `Number.MAX_SAFE_INTEGER`.
* **Configuration from a file:** `JSON.parse(await readFile("pqca.json", "utf8"))`, then `Engine.open(config)`. Each part connects under its own environment prefix (`database.env_prefix`).

## Which class to use

| Class | Use it when | Calls |
| :--- | :--- | :--- |
| `Engine` | The library should read keys and policy from your database and secrets store | `await Engine.open(config)`; every call returns a Promise |
| `Provisioning` | You set up keys, policies and partners, run rotation jobs, or export the live CBOM | `await Provisioning.open(config)`; Promises |
| `Erasure` | You manage retention rules, legal holds and erasure requests | `await Erasure.open(config)`; Promises |
| `Core` | Your application does its own input and output, and hands keys to the library | `new Core(config)`; calls return directly |

**The event loop is never blocked.** `Engine`, `Provisioning` and `Erasure` reach databases and secrets stores, so each call runs on a worker thread and resolves when it ends. `Core` only computes, from microseconds to a few milliseconds, so its calls return directly.

Failures throw `PqcaError` with a `reason` code and never include secrets. Close handles with `close()`, `using` or `await using`. Plaintext comes back as a `Buffer`; JavaScript cannot wipe strings, so keep plaintext lifetimes short.

Import `@pqc-agility/pqc-agility` before any other package that uses Koffi: the package gives each native call an 8 MiB stack, a setting Koffi accepts only before its first call.

For settings, see [Configuration](../configuration/).
