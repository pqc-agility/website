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
npm install @pqc-agility/pqc-agility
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

## Protect your first column

Your own program and database: protect a phone number, write it with [`pg`](https://www.npmjs.com/package/pg), find the row and open the value. With PostgreSQL:

1. **Prepare the database** as in [Configuration](../configuration/#prepare-the-database): the schema, a user per part, and TLS.
2. **Create your table** in your application's schema. The layout is explained in [Storing protected values](../guides/storage/).

   ```sql
   CREATE SCHEMA app;
   CREATE TABLE app.customers (
     customer_id uuid NOT NULL PRIMARY KEY,
     org_id      uuid,
     phone       text COLLATE "C",
     phone_ds    text COLLATE "C",
     phone_bi    varchar(150) COLLATE "C",
     key_label   varchar(200) COLLATE "C" NOT NULL,
     key_version bigint NOT NULL,
     row_version bigint NOT NULL DEFAULT 1
   );
   CREATE INDEX idx_customers_phone_bi ON app.customers (phone_bi);
   GRANT USAGE ON SCHEMA app TO app_runtime;
   GRANT SELECT, INSERT, UPDATE ON app.customers TO app_runtime;
   ```

3. **Install and configure.** `npm install @pqc-agility/pqc-agility pg`. Put the [configuration file](../guides/fields/) in `pqca.json` and the variables in `.env`, one set per part: `PQCA_DB_*` for the application, `PQCA_PROV_*` for keys, `PQCA_POL_*` for policy.
4. **Run it** with `node --env-file=.env first-column.mjs`:

```js title="first-column.mjs"
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import pg from "pg";
import { Actor, Engine, Provisioning } from "@pqc-agility/pqc-agility";

const config = JSON.parse(await readFile("pqca.json", "utf8"));
const as = (prefix) => ({ ...config, database: { ...config.database, env_prefix: prefix } });
const org = randomUUID(); // the tenant
const actor = new Actor(randomUUID(), randomUUID(), "CHG-1001");

// ---- Once, by the people who manage keys: a policy profile, a key, and the column's policy.
{
  await using policy = await Provisioning.open(as("PQCA_POL"));
  await policy.assignProfile("NIST_FIPS", "2026-01-01", actor, { orgId: org });
  await using keys = await Provisioning.open(as("PQCA_PROV"));
  await keys.addKeyVersion("customer-pii", actor, {
    orgId: org, dsAlgorithm: "HMAC-SHA512", blindIndexAlgorithm: "HMAC-SHA512",
  });
  await keys.upsertFieldPolicy(actor, {
    service_name: "customer-service", table_name: "customers", column_name: "phone",
    classification: "sensitive_searchable", key_label: "customer-pii",
    blind_index_mode: "standalone", normalization_rule: "exact",
  });
}

// ---- The application.
await using engine = await Engine.open(config);
const db = new pg.Client({
  host: process.env.PQCA_DB_HOST, port: process.env.PQCA_DB_PORT,
  database: process.env.PQCA_DB_DATABASE,
  user: process.env.PQCA_DB_USER, password: process.env.PQCA_DB_PASSWORD,
  ssl: { ca: await readFile(process.env.PQCA_DB_CA_FILE) },
});
await db.connect();

// Phone numbers: search compares exactly, so bring every number to one form first (E.164).
const e164 = (phone) => phone.replace(/[\s().-]/g, "");

// Protect, then write the stored form into the row's columns.
const id = randomUUID();
const stored = await engine.protectField("customers", "phone", [id], e164("+91 98765 43210"),
  { orgId: org, rowVersion: 1 });
await db.query(
  `INSERT INTO app.customers (customer_id, org_id, phone, phone_ds, phone_bi, key_label, key_version, row_version)
   VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
  [id, org, stored.ciphertext, stored.signature, stored.blind_index, stored.key_label, stored.key_version, 1]);

// Find the row by phone number, written another way.
const search = await engine.blindIndexQuery("customers", "phone", e164("+91 9876 543 210"), { orgId: org });
const { rows } = await db.query(
  `SELECT customer_id, row_version, org_id, key_label, key_version,
          phone AS ciphertext, phone_ds AS signature, phone_bi AS blind_index
   FROM app.customers WHERE org_id = $1 AND phone_bi = ANY($2)`, [org, search]);

// Open: the stored form holds only its own properties; the row's key and version go alongside.
const { customer_id, row_version, ...value } = rows[0];
const phone = await engine.openField("customers", "phone", [customer_id], value, { rowVersion: row_version });
console.log(`customer ${customer_id}: ${phone}`);
await db.end();
```

It prints the customer's ID and `+919876543210`. The first block sets up the key and the column's policy; in a real deployment the people who manage keys run it once, and the application only opens an `Engine`.

**If the first call fails** with `store_unavailable`, check that the server accepts TLS and that `PQCA_DB_CA_FILE` names the authority that signed its certificate: the library does not connect without TLS. For a local server without a certificate, `PQCA_DB_REQUIRE_TLS=false` works in the development profile.

## Working examples

The [guides](../guides/) show a complete Node.js program for each workflow: fields and search, the public-key envelope, erasure, key rotation, messages between organizations, the live CBOM, files, and the algorithms on their own. CI runs every one of them against PostgreSQL. In the [repository](https://github.com/pqc-agility/pqc-agility-node), run them with `examples/run.sh`.

## In applications

* **Express, Fastify, Nest:** open one `Engine` when the process starts and pass it to your routes; close it on shutdown (`await engine.close()`). Express 5 and Fastify send a rejected `PqcaError` to the error handler, so a tampered value can become a 422 response with its `reason`.
* **Reading the stored form back with `pg`:** select the [stored form's properties](../guides/storage/#the-stored-form) by name, as above. `pg` returns a `bigint` column as a string, such as `"3"`; the library accepts `key_version` and `row_version` either way.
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

## Decrypted values in memory

The Rust core wipes its own copies of keys and plaintext when it frees them. In Node.js, a value you open arrives as a `Buffer`, decoded from a string. You can zero the `Buffer` with `buf.fill(0)` once you are done, but the string stays in memory until the garbage collector reuses it, and cannot be wiped. So keep plaintext only as long as you need it, never log it, and let the operating system protect the rest: no swap or encrypted swap, and no core dumps in production.
