---
title: Adding policy
description: Who sets up policy, key labels, key versions and field policies, in which order, and why application code never names an algorithm.
---

Cryptographic agility comes from one rule: **application code never names an algorithm**. It names a table, a column and a record key. Everything else, which key, which algorithms, which mode, comes from policy that people set up and change without touching the code.

This page shows that setup: what it consists of, who does each part, and in which order. The [fields guide](../fields/) runs it as a complete program.

## The four parts, in order

| Step | What | Who | Database user |
| :--- | :--- | :--- | :--- |
| 1 | **Policy profile** for each tenant, for example `NIST_FIPS` | Policy administrator | Policy administration (`PQCA_POL`) |
| 2 | **Key labels**: the names of your keys, one per purpose | Architect | None: a naming decision |
| 3 | **Key versions** of each label, with their algorithms | Security administrator, through the provisioning service | Provisioning (`PQCA_PROV`) |
| 4 | **Field policies**: for each table and column, its classification and key label | Architect, through the provisioning service | Provisioning (`PQCA_PROV`) |

Then the application protects and opens values as its own database user (`PQCA_DB`), which can read policy and keys but change neither.

### 1. Policy profile: what is allowed

A profile is a published set of rules: which algorithms are allowed for new keys, which only for reading old values, and from which dates. The policy pack contains `NIST_FIPS`, `EU_BSI_HYBRID`, `UK_NCSC`, `SG_CSA_MAS`, `RBI`, `AU_ASD` and `CA_CCCS`. Each tenant is assigned one, from a date:

```python fragment
admin.assign_profile("NIST_FIPS", "2026-01-01", actor, org_id=tenant)
```

Without a profile, no key version can be added for that tenant: the request is refused with `policy_refused`.

### 2. Key labels: one per purpose

A key label names a key and all its versions, for example `db.customer-contact`. Every value records the label and version that protected it.

**Start coarse, split when needed.** Begin with one label per kind of store, then split a label when its data needs different treatment:

| Start with | Split into, when needed |
| :--- | :--- |
| `db.customer` | `db.customer-contact`, `db.customer-id-number`, `db.payment-card` |
| `files.documents` | `files.contracts`, `files.medical-images` |
| `logs.support` | `logs.audit` |

Give data its own label when any of these differ:

* **who may read it** (a support team, a finance team, a partner);
* **the rules that apply** (card data, health data, personal data);
* **how often its key is rotated**, or how long it is kept;
* **the mode** (Mode A, B or C, below).

Not one label per column: that multiplies keys without making anything safer. Tenants need no labels of their own, because every key version also belongs to a tenant (`org_id`).

A label is lowercase letters, digits and `.` `_` `:` `-`, starting with a letter or digit, up to 200 characters.

### 3. Key versions: the algorithms, checked against the profile

A key version is where algorithms are chosen. The provisioning service adds one for each label:

```python fragment
provisioning.add_key_version(
    "db.customer-contact", actor, org_id=tenant,
    ds_algorithm="ML-DSA-65",              # signature; or a MAC such as HMAC-SHA512
    blind_index_algorithm="HMAC-SHA512",   # only for labels with searchable fields
)
```

Every algorithm named is checked against the tenant's profile. One the profile does not allow for new keys is refused with `algorithm_not_allowed` (for example Ed25519 under `NIST_FIPS`), so a key version can only ever use what policy permits. Two options decide the mode:

* `kem_algorithm`, for example `ML-KEM-768`: the label becomes **Mode B**; writers hold only the public key.
* `subject_kek=True`: the label can also serve **Mode C** fields, with one key per person.

Neither: **Mode A**, one secret key for the purpose.

### 4. Field policies: which columns, with which label

```python fragment
provisioning.upsert_field_policy(
    actor,
    service_name="customer-service", table_name="customers", column_name="email",
    classification="sensitive_searchable", key_label="db.customer-contact",
    blind_index_mode="standalone", normalization_rule="nfc_trim_lower",
)
```

* `classification`, decided before any code:

  | Classification | Use for | Search |
  | :--- | :--- | :--- |
  | `not_sensitive` | Everything else: stays plaintext | Normal |
  | `sensitive` | Values that are read but never searched for | None |
  | `sensitive_searchable` | Values found by exact match, such as an email address | A blind index |
  | `sensitive_low_cardinality` | Values with few possible values, such as a status | Avoid a blind index on its own: anyone who can read the table could count how often each value occurs. Narrow the query by other columns, or use a compound blind index |
* `data_subject_scope=True` makes the column **Mode C**: each person's values use their own key, which can be destroyed. The label needs a key version with `subject_kek`.
* A blind index needs a `normalization_rule`, so a search for ` Alice@Example.com` finds `alice@example.com`.

## The application: no algorithm anywhere

```python fragment
stored = engine.protect_field("customers", "email", [customer_id], b"alice@example.com", org_id=tenant)
```

The engine finds the field policy, the label's current key version and its algorithms. The stored form carries `org_id`, `key_label` and `key_version`, and opening a value finds the same key version again through them. So a value can always be opened, whichever version, algorithm or mode protected it.

## Three settings per field

Each protected field has three independent settings: **who can decrypt** (Mode A or B, from the key version), **whose key** (per purpose, or per person for Mode C, from the field policy), and **where it is stored** (your schema: [storing protected values](../storage/)). [Choosing a mode](../modes/#three-settings-per-field) shows which combinations are available.

## A worked example: a customer service

**The case.** A customer service keeps customers in one table. Support finds customers by email. A web form collects phone numbers, and the form itself must not be able to read them back. A customer's marketing preferences must be erasable the day they withdraw consent. The service is used by several businesses (tenants), each with its own customers.

**Three identifiers, three jobs.** Say the service is used by two banks, Acme Bank and Beta Bank, and Alice is a customer of Acme Bank:

| Identifier | Example | Answers | Without it |
| :--- | :--- | :--- | :--- |
| `org_id` | Acme Bank's id | Whose policy and keys apply? | Both banks would share keys: one bank's leaked key would expose the other's customers |
| `customer_id` | Alice's row | Which row is this value bound to? | A value could be copied from Alice's row to Bob's and still open |
| `data_subject_id` | Alice, the person | Whose personal key protects this value (Mode C)? | Alice could not be erased without erasing everyone under the same key |

With one bank only, `org_id` stays empty. `data_subject_id` is often the same value as `customer_id`; it differs when one person has several rows (two accounts: both carry Alice's id, so erasing Alice covers both), or when a row is about someone else (an emergency contact stored with Alice's record belongs to the contact).

**The policy for it**, set up once per tenant:

| Column | Classification | Key label | Mode | Why this label |
| :--- | :--- | :--- | :--- | :--- |
| `email` | `sensitive_searchable` | `db.customer-contact` | A | Read and searched by support |
| `phone` | `sensitive` | `db.intake` | B (`kem_algorithm`) | Written by the web form, which holds only the public key |
| `preferences` | `sensitive` | `db.customer-preferences` | C (`subject_kek`, `data_subject_scope`) | Erasable per person |
| `customer_id`, `created_datetime` | `not_sensitive` | | | Plaintext |

Three labels, because the three columns differ in who reads them and how they end; not because they are three columns.

**Stored in a new table (greenfield): the key columns next to the values.** Each label has its own `key_label` and `key_version` columns; the tenant is one `org_id` for the row.

```sql
-- PostgreSQL. Each comment says what the column holds, where its value comes from,
-- and which policy setting it follows. "stored." means a part of the stored form that
-- protect_field (or protect_subject_field, Mode C) returns; open_field takes the same parts back.
CREATE TABLE customers (
  customer_id             uuid PRIMARY KEY,
  org_id                  uuid,
  data_subject_id         uuid NOT NULL,
  email                   text COLLATE "C",
  email_ds                text COLLATE "C",
  email_bi                varchar(150) COLLATE "C",
  phone                   text COLLATE "C",
  phone_ds                text COLLATE "C",
  phone_key_label         varchar(200) COLLATE "C",
  phone_key_version       bigint,
  preferences             text COLLATE "C",
  preferences_ds          text COLLATE "C",
  preferences_key_label   varchar(200) COLLATE "C",
  preferences_key_version bigint,
  key_label               varchar(200) COLLATE "C" NOT NULL,
  key_version             bigint NOT NULL,
  row_version             bigint NOT NULL DEFAULT 1,
  created_datetime        timestamp(6) NOT NULL
);
CREATE INDEX ON customers (org_id, email_bi);    -- search by email
CREATE INDEX ON customers (data_subject_id);     -- erasure: find a person's rows

COMMENT ON TABLE customers IS 'Customers of each tenant. Field policies: service customer-service, table customers.';
COMMENT ON COLUMN customers.customer_id IS 'Which row. Set by the application (UUIDv7), never changed. Passed as record_pk; signed with every protected value, so a value copied to another row does not open.';
COMMENT ON COLUMN customers.org_id IS 'Which tenant. Set by the application; passed as org_id and returned as stored.org_id. Selects the tenant''s policy profile and keys. NULL when the service has one tenant.';
COMMENT ON COLUMN customers.data_subject_id IS 'Which person. Set by the application; passed as data_subject_id to the Mode C calls for preferences. Often equal to customer_id.';
COMMENT ON COLUMN customers.email IS 'stored.ciphertext. Field policy: sensitive_searchable, key label db.customer-contact (Mode A).';
COMMENT ON COLUMN customers.email_ds IS 'stored.signature: checked before email is decrypted.';
COMMENT ON COLUMN customers.email_bi IS 'stored.blind_index. Search: WHERE email_bi = ANY(blind_index_query(...)). Normalization nfc_trim_lower.';
COMMENT ON COLUMN customers.phone IS 'stored.ciphertext, with the key encapsulation. Field policy: sensitive, key label db.intake (Mode B): the web form holds only the public key.';
COMMENT ON COLUMN customers.phone_ds IS 'stored.signature.';
COMMENT ON COLUMN customers.phone_key_label IS 'stored.key_label: db.intake.';
COMMENT ON COLUMN customers.phone_key_version IS 'stored.key_version.';
COMMENT ON COLUMN customers.preferences IS 'stored.ciphertext under the person''s own key. Field policy: sensitive, key label db.customer-preferences, data_subject_scope (Mode C): erasable per person.';
COMMENT ON COLUMN customers.preferences_ds IS 'stored.signature.';
COMMENT ON COLUMN customers.preferences_key_label IS 'stored.key_label: db.customer-preferences.';
COMMENT ON COLUMN customers.preferences_key_version IS 'stored.key_version.';
COMMENT ON COLUMN customers.key_label IS 'stored.key_label of the row''s main label, db.customer-contact (here: email). Standard name: the library''s default.';
COMMENT ON COLUMN customers.key_version IS 'stored.key_version of that label: which version protected the value; changes after a rotation.';
COMMENT ON COLUMN customers.row_version IS 'stored.row_version: optimistic locking, signed with every protected value of the row.';
COMMENT ON COLUMN customers.created_datetime IS 'Not sensitive: plaintext.';
```

The column names are the standard ones of the [reference schema](https://github.com/pqc-agility/spec/blob/main/schema/postgresql/07_application_templates.sql), which are also the library's defaults: `key_label` and `key_version` for the row's main label, `<column>_ds` and `<column>_bi` next to each value, and `<column>_key_label` and `<column>_key_version` only for a field whose label differs from the row's. Keeping them makes the table readable to anyone who knows the library, and a rotation needs no column settings for them; see [standard column names](../storage/#standard-column-names).

**Stored next to an existing table (brownfield): the envelope table.** The existing table keeps its columns and its integer key; the protected values move to `crypto_envelopes`, one row per column:

```sql
-- The existing table, unchanged except that the plaintext columns are emptied after migration
-- customers_legacy (id bigint PRIMARY KEY, name text, email text, phone text, preferences text, ...)

-- crypto_envelopes, for customer id 42 (values shortened):
-- table_name        record_pk  column_name   key_label                key_version  data_subject_id  ciphertext_value  value_ds  value_bi
-- customers_legacy  42         email         db.customer-contact      3            NULL             'AbC…'            'Qz…'     'h7…'
-- customers_legacy  42         phone         db.intake                1            NULL             'Kx…'             'Mn…'     NULL
-- customers_legacy  42         preferences   db.customer-preferences  2            019b2ec1-…       'Tt…'             'Pp…'     NULL
```

Reading customer 42 is one query on `crypto_envelopes` by `table_name` and `record_pk`, as in [storing protected values](../storage/#existing-tables-the-envelope-table). The policy is the same for both layouts: only where the stored form is written differs.

**What changes later, and what does not.** When the tenant's profile drops ML-DSA-65 for ML-DSA-87, the security administrator adds `db.customer-contact` version 4 and rotates: the rows above get `key_version` 4, and neither the table definitions nor the application code change.

## Changing policy later

This is where the setup pays off. None of these changes touch application code:

| Change | What you do |
| :--- | :--- |
| A stronger algorithm, or a profile that no longer allows an old one | Add a key version with the new algorithm, then [rotate](../rotation/) |
| A new profile for a tenant | Assign it, run `evaluate_policy`: it lists each key version the new profile no longer allows, as a transition to plan |
| Mode A to Mode B | Add a key version with `kem_algorithm`, then rotate |
| A field becomes erasable per person (Mode C) | A key version with `subject_kek`, the field policy, then rotate; the application starts passing the person's identifier |
| A label split in two | New label with its key versions, the field policies moved to it, then rotate those fields |

Old and new values work side by side until the rotation is done, because every value records its own key version.

## Files and logs

Files ([files guide](../files/)) and sensitive values in logs (`protect_log_field`) use the `Core` form today: the application supplies the keys and names the algorithms, and the key label is recorded with the value but not looked up in policy. Use a label per kind of file or log as above, so moving them under policy later keeps the same names. Keep secrets out of logs entirely where you can; protect a value before it reaches the logger only when the log must keep it.

## In each language

| | Rust | Python | PHP | Node.js | Java |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Profile | `assign_profile` | `assign_profile` | `assignProfile` | `assignProfile` | `assignProfile` |
| Key version | `add_key_version` | `add_key_version` | `addKeyVersion` | `addKeyVersion` | `addKeyVersion` |
| Field policy | `upsert_field_policy` | `upsert_field_policy` | `upsertFieldPolicy` | `upsertFieldPolicy` | `upsertFieldPolicy` |
| Policy evaluation | `evaluate_policy` | `evaluate_policy` | `evaluatePolicy` | `evaluatePolicy` | `evaluatePolicy` |

The complete setup runs in CI in every language as part of the [fields example](../fields/).
