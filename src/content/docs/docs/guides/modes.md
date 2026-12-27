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
| Private key | Per person | Not yet: see the overlaps below | Not yet |

Each field chooses for itself, so one table can mix them: an email in Mode A, marketing preferences in Mode C, both in the business table, and a free-text note in Mode B in the envelope table.

## Choosing key labels

A key label is the unit of separation: values under different labels never share a key. Start with one label per kind of store (`db.customer`, `files.documents`, `logs.support`), and split a label when its data has different readers, rules, rotation schedule or mode. Not one per column. [Adding policy](../policy/#2-key-labels-one-per-purpose) has the naming scheme and examples.

## Overlaps between modes

The three modes are combinations of two independent choices. Seen that way, every overlap is a pair of settings rather than a new mode:

* **Who can decrypt:** anyone holding a symmetric key (A, C), or only the holder of a private key (B).
* **Key scope:** one key per purpose (A, B), or one key per person (C).

Signature or MAC is a third choice, independent of both, and available with every combination.

| Combination | Status | Notes |
| :--- | :--- | :--- |
| Symmetric, per purpose (Mode A) | Available | The default |
| Public key, per purpose (Mode B) | Available | |
| Symmetric, per person (Mode C) | Available | Built on a Mode A key |
| Different modes for different columns of one table or service | Available | Chosen per column in field policy; see [Combining modes](#combining-modes-in-one-system) |
| Values of two modes in one column, during a change | Available | Each value records its key version; a [rotation](../rotation/) moves them |
| Written in Mode B, then moved to Mode A or C by a reader | Available, in application code | The reader opens each value and protects it again: for example, an intake table moved into the main table. Personal data stays in Mode B until the job runs |
| **Public key, per person** (the writer cannot read, and each person's data is erasable) | Not available; needs design | For example, a kiosk or web form collecting personal data. Open questions: how a writer creates the first key for a new person without holding a key that opens other values; keeping each person's public key authentic; about 1.1 KB more per value. Until then, use the row above, or Mode B with deleted rows and expiring backups |
| One value readable by several readers, each with its own private key | Not available; needs design if asked for | Today: one value per reader, or one [message](../messages/) per partner |
| One value encrypted twice, in two modes at once | Out of scope | No protection beyond the stronger mode, at twice the cost |

A later brainstorm settles which of the "needs design" rows become settings, with a written plan before any code. Each one would be a value of the settings above, chosen per key version and field in configuration, not a new letter with code of its own.

## Changing later

| Change | How | Application code |
| :--- | :--- | :--- |
| A stronger algorithm, for example ML-DSA-87 or ML-KEM-1024 | New key version, then a [rotation](../rotation/) | Unchanged |
| Mode A to Mode B, or back | New key version with or without `kem_algorithm`, then a rotation | Unchanged |
| A field to Mode C | Field policy and a key version with `subject_kek`, then a rotation | Passes the person's identifier for that field |
| A field out of Mode C | Field policy, then a rotation | Stops passing it |

## In each language

The same three examples run in CI in Rust, Python, PHP and Node.js, against PostgreSQL: [fields](../fields/) (Mode A), [public-key envelope](../envelope/) (Mode B) and [erasure with retention](../erasure/) (Mode C). Java follows with its first beta. The [configuration page](../../configuration/) lists the settings.
