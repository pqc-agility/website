---
title: Choosing a mode
description: Modes A, B and C compared, how to combine them in one system, and worked architectures, for architects and application developers.
---

Every value PQC Agility protects is encrypted with AES-256, then signed (or authenticated with a MAC), and its signature is checked before it is decrypted. What differs between the three modes is **which key encrypts the value, and who can hold it**. The mode is chosen in policy and key provisioning, per field, not in application code.

## The three modes

| | Mode A: purpose key | Mode B: public-key envelope | Mode C: key per person |
| :--- | :--- | :--- | :--- |
| **Encrypts with** | One symmetric key per purpose and key version, for example `customer-data` v3 | A new data key for each value, delivered by key encapsulation (ML-KEM-768, ML-KEM-1024 or X25519MLKEM768) to the reader's public key | A random key for each person (data subject), wrapped under a key-encryption key of the purpose key version |
| **Use it when** | The same services write and read: most fields | A writer must not be able to read: intake services, devices, web forms, files or messages for another party | One person's data must be erasable on request, including copies in backups and replicas |
| **Protects against** | Stolen database passwords, copied backups, curious administrators, changed values | All of Mode A's, and a compromised writer: what it holds cannot open stored values | All of Mode A's; after erasure, every copy of that person's values stays unreadable |
| **Costs** | The least: no per-value key material | About 1.1 KB more per value, and one decapsulation per read | A wrapped key per person and purpose; a key lookup on first use (then cached) |
| **Search (blind index)** | Yes | Yes, if the writer also holds the blind-index key | Yes |
| **Provisioned as** | A key version without `kem_algorithm` (the default) | A key version with `kem_algorithm` | A Mode A key version with `subject_kek`, and a field policy with `data_subject_scope` |
| **Example** | [Fields](../fields/) | [Public-key envelope](../envelope/) | [Erasure with retention](../erasure/) |

Signatures and encryption are independent choices: Mode B with a MAC suits a writer the readers trust, such as their own intake service; a signature is needed when readers must not be able to create values in the writer's name. Mode A with a signature lets others check who wrote a value. [Terms we use](../../concepts/#terms-we-use)

## When not to use a mode

* **Not Mode B** when the writer reads its own data back soon after: it pays for a decapsulation on every read and gains nothing.
* **Not Mode C** for data that is not about one person (product data, configuration), or when a write-only service must write it: Mode C needs a Mode A key, because writers unwrap the person's key.
* **Not any mode** for data that need not stay secret or unchanged: platform encryption of disks and backups is enough. See [long-term options](../../../stay-protected/long-term-options/).

## Combining modes in one system

Modes are chosen per column, in policy. One service can use all three:

1. **Field policy** names, for each table and column, its classification and key label, and whether it is per person (`data_subject_scope`). The order of the setup, and who does each part, is in [adding policy](../policy/).
2. **Key provisioning** decides each label's algorithms: with `kem_algorithm`, the label is Mode B; with `subject_kek`, it can serve Mode C fields.
3. **Application code** names tables, columns and record keys, never algorithms. A Mode C field also passes the person's identifier (a surrogate such as a UUIDv7, never an email address).

Rules that keep it consistent:

* Mode C needs a Mode A label (writers must unwrap the person's key).
* A writer that may not read gets only public keys and its signing key from the secrets store; the store's access policy enforces that, not the library.
* Every stored value records its key label and version, so values of different modes and versions coexist in one table during a change. Where the values go: [storing protected values](../storage/).

## Worked architectures

**A patient record service.** Diagnoses and test results are Mode C (erasable per patient once retention allows); the patient's identifier for lookups is Mode A with a blind index; billing codes, needed for years by finance, are Mode A under their own label. A legal hold stops erasure of a patient under investigation.

**An intake path: web forms and field devices.** The form handler and the devices hold only the public key of the `intake` label (Mode B) and a signing key each; they cannot read what they or others submitted. The back office, the only reader, holds the private key. Devices that send after being offline follow the [synchronization notes](../../../stay-protected/critical-infrastructure/#data-between-servers-and-devices-online-and-offline).

**A customer table with search and erasure.** Email is Mode A with a blind index, so support can find a customer; marketing preferences are Mode C, so they are erased the day the customer withdraws consent; the tax identifier is Mode C with a retention rule until the record-keeping period ends: erasure is requested once, and the scheduled job completes it when the rule allows.

**Messages between organizations.** [Messages](../messages/) are usually encrypted to the receiver's public key, as in Mode B, and signed by the sender, bound to sender, receiver and endpoint.

## Three settings per field

Every protected field has three settings, chosen independently. Together they say everything about how it is protected:

| Setting | Choices | Set in |
| :--- | :--- | :--- |
| **Who can decrypt** | A secret key (Modes A, C), or only the holder of a private key (Mode B) | The key version of the field's label |
| **Whose key** | One key per purpose (Modes A, B), or one per person (Mode C) | The field policy |
| **Where it is stored** | Columns in the business table, or rows in an envelope table | Your schema |

Whatever the settings, every stored value carries the same three key columns: `org_id`, `key_label` and `key_version`, plus `data_subject_id` for Mode C. The mode and the algorithms are not stored with the value: they belong to the key version those columns point to. So changing a field's mode or algorithm means adding a key version, and the stored layout never changes.

| Who can decrypt | Whose key | Columns in the business table | Envelope table |
| :--- | :--- | :--- | :--- |
| Secret key | Per purpose (Mode A) | Available | Available |
| Private key | Per purpose (Mode B) | Available | Available |
| Secret key | Per person (Mode C) | Available: the field has its own key columns | Available: the envelope row has `data_subject_id` |
| Private key | Per person | Not yet: see [below](#not-available-yet) | Not yet |

Each field chooses for itself, so one table can mix them: an email in Mode A, marketing preferences in Mode C, both in the business table, and a free-text note in Mode B in the envelope table.

## Choosing key labels

A key label is the unit of separation: values under different labels never share a key. Start with one label per kind of store (`db.customer`, `files.documents`, `logs.support`), and split a label when its data has different readers, rules, rotation schedule or mode. Not one per column. [Adding policy](../policy/#2-key-labels-one-per-purpose) has the naming scheme and examples.

## Not available yet

Everything else people ask about is available: different modes for different columns of one table, values of two modes in one column while a [rotation](../rotation/) moves them, and moving values written in Mode B to Mode A or C (a reader opens each value and protects it again, for example when an intake table is moved into the main table). Signature or MAC is chosen independently and works with every combination.

* **Public key, per person:** the writer cannot read, and each person's data is erasable, as for a kiosk or web form collecting personal data. Needs design: how a writer creates a new person's first key without a key that opens other values, keeping each person's public key authentic, and about 1.1 KB more per value. Until then, use Mode B and move values to Mode C, or Mode B with deleted rows and expiring backups.
* **One value for several readers**, each with their own private key. Today: one value per reader, or one [message](../messages/) per partner.
* **One value encrypted twice, in two modes:** out of scope. It adds no protection beyond the stronger mode, at twice the cost.

If any of these is built, it will be a setting chosen per key version and field in configuration, not a new mode with code of its own, and with a written plan first.

## Changing later

A stronger algorithm, a move between Mode A and Mode B, or a field moving into or out of Mode C: each is a new key version or field policy, then a [rotation](../rotation/), and the application code stays the same. The only exception is Mode C, where the application passes the person's identifier. [Changing policy later](../policy/#changing-policy-later) lists each change and what to do.

## In each language

The same three examples run in CI in Rust, Python, PHP, Node.js and Java, against PostgreSQL: [fields](../fields/) (Mode A), [public-key envelope](../envelope/) (Mode B) and [erasure with retention](../erasure/) (Mode C). Java follows with its first beta. The [configuration page](../../configuration/) lists the settings.
