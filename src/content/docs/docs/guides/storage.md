---
title: Storing protected values
description: Where the ciphertext, signature or MAC, and blind index go in your database - new columns for new tables, a separate envelope table for existing ones.
---

Protecting a field returns its **stored form**: the ciphertext, the signature or MAC, the blind index (searchable fields only), and the key label and version that made them. Your application writes these with its own database driver, in one of two layouts. Both are supported by the library's PostgreSQL and MySQL adapters, which rotation and erasure use to find the values.

| | Inline columns | Envelope table (sidecar) |
| :--- | :--- | :--- |
| **Suits** | New tables (greenfield), or tables you may change | Existing tables you cannot or do not want to change (brownfield, legacy) |
| **Business table** | Gains columns per protected field | Unchanged, or keeps only the ciphertext |
| **Reads** | One query | A join, or a second query |
| **Writes** | One row | The row and its envelopes, in one transaction |

## New tables: inline columns

For each protected field, the value column holds the ciphertext, with a column next to it for the signature or MAC, and one for the blind index if the field is searchable. The key label and version go in columns of their own, shared by the fields that use the same key label.

```sql
-- PostgreSQL. MySQL: text CHARACTER SET ascii COLLATE ascii_bin, and int UNSIGNED.
CREATE TABLE customers (
  customer_id      uuid NOT NULL PRIMARY KEY,   -- or char(36) holding a UUIDv7
  org_id           uuid,                        -- the tenant, when keys are per tenant
  data_subject_id  uuid,                        -- the person the row belongs to
  email            text COLLATE "C",            -- ciphertext: IV || encrypted value, encoded
  email_ds         text COLLATE "C",            -- signature or MAC
  email_bi         varchar(150) COLLATE "C",    -- blind index, for search
  date_of_birth    text COLLATE "C",            -- a Mode C field ...
  date_of_birth_ds text COLLATE "C",
  date_of_birth_key_label   varchar(200) COLLATE "C",  -- ... so it has its own key columns
  date_of_birth_key_version bigint,
  key_label        varchar(200) COLLATE "C" NOT NULL,
  key_version      bigint NOT NULL,
  row_version      bigint NOT NULL DEFAULT 1
);
CREATE INDEX idx_customers_email_bi ON customers (email_bi);
CREATE INDEX idx_customers_key ON customers (org_id, key_label, key_version);
CREATE INDEX idx_customers_subject ON customers (data_subject_id);
```

* **Byte-exact columns:** a binary collation (`COLLATE "C"`, `ascii_bin`) and no trimming, so values compare as written.
* **Nullable protected columns,** so a value can be deleted and a blind index cleared on erasure.
* **A field with another key label** (for example a Mode C field next to Mode A fields) needs its own key label and version columns.
* **Indexes:** on the blind-index column for search, on the key label and version for rotation, and on the data subject for erasure.

The full templates are in the specification: [PostgreSQL](https://github.com/pqc-agility/spec/blob/main/schema/postgresql/07_application_templates.sql), [MySQL](https://github.com/pqc-agility/spec/blob/main/schema/mysql/07_application_templates.sql) (`customers_example`).

## Standard column names

Use these names where they fit. They are those of the [reference schema](https://github.com/pqc-agility/spec/blob/main/schema/postgresql/07_application_templates.sql) and the library's defaults, so rotation and erasure find the columns without settings, and anyone who knows the library can read your table.

| Column | Holds | In the rotation layout |
| :--- | :--- | :--- |
| `org_id` | The tenant (`stored.org_id`) | Default `org_column`. Set `"org_column": null` for a table with one tenant |
| `key_label`, `key_version` | The label and version of the row's main label | Default for every field |
| `<column>` | The ciphertext | `column` |
| `<column>_ds` | The signature or MAC | Default `ds_column` |
| `<column>_bi` | The blind index | Default `bi_column` when the field is `searchable` |
| `<column>_key_label`, `<column>_key_version` | Label and version of a field whose label differs from the row's | Name them in `label_column` and `version_column` |
| `data_subject_id` | The person, for Mode C fields | `subject_column`, when the table has Mode C fields |
| `row_version` | The row's version for optimistic locking; signed with the row's values when your application passes it | `row_version_column`, when your application passes `row_version` as it protects values |

## The stored form

Protecting a value returns an object (a dictionary or map in some languages) with these properties. Write each into its column; to open, pass back an object with the same properties, read from the row:

| Property | Inline column | Type | Empty when |
| :--- | :--- | :--- | :--- |
| `ciphertext` | `<column>` | Text | Never |
| `signature` | `<column>_ds` | Text: the signature or MAC | Never |
| `blind_index` | `<column>_bi` | Text | The field is not searchable (`null`) |
| `key_label` | `key_label`, or `<column>_key_label` | Text | Never |
| `key_version` | `key_version`, or `<column>_key_version` | Integer; a string of digits is accepted back | Never |
| `org_id` | `org_id` | UUID | Keys not per tenant (`null`) |
| `row_version` | `row_version` | Integer | No row version was passed (`null`) |

**Pass only these properties.** An object with any other key, such as the row's `customer_id`, is refused (`value_malformed`), so a value is never opened with something the library did not write. Name the columns in the query, with the property names as aliases:

```sql
SELECT customer_id, row_version, org_id, key_label, key_version,
       email AS ciphertext, email_ds AS signature, email_bi AS blind_index
FROM customers WHERE customer_id = $1;
```

then pass the row without `customer_id`. Properties that are `null` or left out are treated alike.

**The row version.** To have a stale value refused, keep a version in the row, add one on every update, and pass it when you protect and when you open (`row_version` in Rust and Python, `rowVersion` in PHP, Node.js and Java). It is then part of what is signed: a value opens only with the version it was written with, so an older copy of the row does not open after an update. Without it, the stored form's `row_version` is `null` and the column is not part of the signature; leave the column to its default.

The envelope table's names are fixed by its template: `key_label`, `key_version`, `ciphertext_value`, `value_ds`, `value_bi`.

**Telling rotation where the values are.** A rotation job reads and rewrites the values itself, so it takes the table's layout. For the `customers` table above:

```json
{ "kind": "inline", "table": "customers", "pk_columns": ["customer_id"],
  "subject_column": "data_subject_id", "row_version_column": "row_version",
  "fields": [
    { "column": "email", "searchable": true },
    { "column": "date_of_birth",
      "label_column": "date_of_birth_key_label", "version_column": "date_of_birth_key_version" } ] }
```

For the envelope table: `{ "kind": "sidecar", "table": "crypto_envelopes" }`. The table is looked up in the schema named by `<prefix>_APP_SCHEMA`.

## Existing tables: the envelope table

The business table stays as it is. Each protected value gets one row in `crypto_envelopes`, keyed by service, table, record key and column:

```sql
-- PostgreSQL (template: crypto_envelopes in 07_application_templates.sql)
CREATE TABLE crypto_envelopes (
  envelope_id      uuid NOT NULL PRIMARY KEY,
  service_name     varchar(100) COLLATE "C" NOT NULL,
  table_name       varchar(64)  COLLATE "C" NOT NULL,
  record_pk        varchar(255) COLLATE "C" NOT NULL,  -- the business row's key, as text
  column_name      varchar(64)  COLLATE "C" NOT NULL,
  org_id           uuid,
  key_label        varchar(200) COLLATE "C" NOT NULL,
  key_version      bigint NOT NULL,
  data_subject_id  uuid,                               -- Mode C only
  row_version      bigint,
  ciphertext_value text COLLATE "C",                   -- or NULL when kept in the business table
  value_ds         text COLLATE "C" NOT NULL,
  value_bi         varchar(150) COLLATE "C",
  created_datetime timestamp(6) NOT NULL
  -- the template adds a unique key on (service_name, table_name, record_pk, column_name),
  -- update timestamps and indexes
);
```

**Record keys of any kind.** `record_pk` holds the business row's primary key in one fixed text form, so integer and composite keys work as well as UUIDs (UUIDv7, UUIDv8 or others):

* a UUID: lowercase, 36 characters (`019b2ec1-a008-76f5-96df-2b2079b77859`);
* an integer: its decimal string (`42`);
* a composite key: a JSON array of its parts in this form, in the table's key-column order (`["42","2026-12-27"]`).

The same form is part of what is signed, so a value copied to another row does not open.

**Prefer a record key that never changes.** Because the key is signed, a value opens only under the key it was protected with. A surrogate key (a UUIDv7, or an auto-increment integer) never changes, so it is the easiest. A composite key works as long as none of its parts ever changes; if one does, protect the row's values again under the new key, in the same transaction.

**One envelope row per protected column.** A business row with three protected columns has three envelope rows, told apart by `column_name`. All of them come back in one query, by the unique key:

```sql
SELECT column_name, org_id, key_label, key_version, data_subject_id,
       ciphertext_value, value_ds, value_bi
FROM crypto_envelopes
WHERE service_name = $1 AND table_name = $2 AND record_pk = $3;
-- several rows at once: AND record_pk = ANY($3)
```

Each envelope row has its own `key_label` and `key_version`, so the columns of one row can use different labels and modes. Use the column's name as it is in the business table; renaming a column means updating its field policy and its envelope rows together. For tables with many protected columns, the rows per business row add up: plan the envelope table's size and its unique index accordingly.

**Keep the row and its envelopes consistent:**

* Same database: write the business row and its envelope rows in **one transaction**.
* Another database or service: use a **transactional outbox**; its events carry ciphertext, never plaintext.
* A missing or mismatched envelope fails verification: an inconsistency shows as an error, never as wrong data.

**Moving existing plaintext** into protected form is an application job: read each value, protect it, write the stored form, then clear or drop the old plaintext and its backups by your retention rules. The library has no tool for this yet.

## Column sizes

Values are stored as text, encoded as Base64 or hex as each key version says (`output_encoding`, `ds_output_encoding`, `bi_output_encoding`). Sizes in bytes, before encoding; Base64 adds a third, hex doubles.

| What | Size |
| :--- | :--- |
| Ciphertext, Mode A | 16-byte IV + the value's length (AES-256-CTR adds nothing) |
| Ciphertext, Mode B | Mode A's, plus the key encapsulation: 1,088 (ML-KEM-768), 1,120 (X25519MLKEM768), 1,568 (ML-KEM-1024) |
| Ciphertext, Mode C | Mode A's, plus a 32-byte key commitment |
| Signature: ML-DSA-65 / ML-DSA-87 | 3,309 / 4,627 (Base64: 4,412 / 6,172 characters) |
| Signature: composite ML-DSA-65 + Ed25519 | 3,373 |
| Signature: SLH-DSA-SHA2-128s / 256s | 7,856 / 29,792 (Base64: up to about 40 KB) |
| MAC: HMAC-SHA512, KMAC256 | 64 (Base64: 88 characters) |
| Blind index | Up to 64 bytes; fits `varchar(150)` in Base64 or hex |

Use `text` (PostgreSQL) or `text`/`mediumtext` (MySQL) for ciphertext and signatures rather than a short `varchar`, so a later change to a larger algorithm needs no schema change. That is what lets you [change algorithms by configuration](../modes/#changing-later).

## In Java

* **Types:** the stored form is a `Map<String, Object>`; write `ciphertext`, `signature` and `blind_index` as strings (`setString`), `key_version` as a `long`, and pass the same map back to `openField`.
* **UUIDs:** `java.util.UUID.toString()` is already lowercase. For a `uuid` column use `setObject(i, uuid)`; for `char(36)`, `setString(i, uuid.toString())`.
* **JPA:** map the protected columns as `String` with `@Column(columnDefinition = "text")` or a `@Lob`, never with a short default length. Protect and open in the service layer, not in an `AttributeConverter`, because the record key must be known first.
* **Envelope table with Spring:** write the business row and its envelopes in one `@Transactional` method; with a separate database, use an outbox table in the business database.

## In Node.js

* **Types:** `pg` returns `bigint` columns as strings, such as `"3"`. The library accepts `key_version` and `row_version` as a number or as a string of digits, so these need no conversion. Select the [stored form's properties](#the-stored-form) by name; a whole row (`SELECT *`) is refused.
* **A complete program** with `pg`: [Protect your first column](../../node/#protect-your-first-column).

The same applies in every language: the library returns the stored form and takes it back; [your driver writes and reads it](../fields/).
