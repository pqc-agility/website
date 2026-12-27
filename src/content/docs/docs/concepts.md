---
title: Concepts
description: Fields, blind indexes, key labels, policies and rotation, in plain words.
---

## What can be protected

| Kind | Example |
| :--- | :--- |
| Database field | An email address or account number in a table |
| File | A contract in object storage |
| Log field | A customer number inside a log line |
| Message | A payment instruction sent to a partner |

## Encrypt, then sign, then verify before decrypting

Every value is encrypted and then signed with a digital signature, or authenticated with a message authentication code. When it is read, that signature or code is checked **before** anything is decrypted. A value that was changed, or moved to another row or table, is refused.

## Key label and key version

Policy ties each protected column to a **key label**, such as `customer-data`. Each label has numbered versions. New values use the current version, and every stored value records the version that protected it. That is what makes a gradual change possible. [Storing protected values](../guides/storage/) shows the columns for new and existing tables.

## Three ways to encrypt

| Mode | How it works | Good for |
| :--- | :--- | :--- |
| A, purpose key | One key per purpose | Most fields |
| B, public-key envelope | A new data key for each value, encapsulated to the reader's public key: anyone with the public key can write; only the holder of the private key can read | Collecting data in places that must not read it |
| C, key per person | Each person's data has its own key | Erasing one person's data by destroying the key |

## Blind index

Encrypted values cannot be searched directly. A **blind index** is a keyed hash of the value, stored next to it. The application hashes the search term the same way and compares. Equal values give equal hashes, so whoever sees the table learns which rows match.

## Policy

A **profile** collects the rules of one or more authorities: which algorithms are approved, and until when. The library refuses new keys the profile does not allow, and reports keys that will need to change.

### What if someone changes the policy or key tables?

They cannot read your data that way. These tables hold references to keys, and the keys themselves are in your secrets store. How far a change gets depends on whose access was stolen:

| Access | What it allows |
| :--- | :--- |
| The application's database role | Reading policies and key references. It cannot change them |
| The provisioning or policy role | Weakening the policy for new keys, or registering keys. Key changes made through the library are recorded in a hash-chained audit log, where each entry depends on the one before it, so they can be found. They are **not prevented** |
| The database owner | Everything above, and removing records. Compare the audit log with a copy kept elsewhere |

A replaced public key is refused if it does not match its registered fingerprint. The policy is checked when a key is created, not each time it is used.

So keep the three roles separate, give the provisioning and policy roles only to a deployment pipeline with a second person's approval, and review the audit log.

## Rotation

To change an algorithm, add a key version, let new values use it, and move the old values in batches. Check them before you retire the old version. The application code stays the same.

## Terms we use

We name each algorithm by its job. Where a term has more than one meaning in the industry, this is the one we use.

| Term | Meaning here | Examples | Source |
| :--- | :--- | :--- | :--- |
| **Symmetric algorithm** | The same secret key protects and opens, or creates and checks | AES-256-CTR, HMAC-SHA512 | |
| **Asymmetric algorithm** | A key pair: a public key that can be shared and a private key that is kept secret. Also called public-key cryptography | ML-KEM, ML-DSA, X25519 | |
| **Encryption** | Makes data unreadable without the key. It does not show whether someone changed the data | AES-256-CTR | [NIST SP 800-38A](https://csrc.nist.gov/pubs/sp/800/38/a/final) |
| **Message authentication code (MAC)** | Shows that data was not changed and came from a holder of the secret key. Anyone who can check a MAC can also create one | HMAC-SHA512 | [FIPS 198-1](https://csrc.nist.gov/pubs/fips/198-1/final) |
| **Digital signature** | Shows that data was not changed and who signed it. Only the private key creates it; anyone with the public key can check it | ML-DSA-65, ML-DSA-87, SLH-DSA | [FIPS 204](https://csrc.nist.gov/pubs/fips/204/final), [FIPS 205](https://csrc.nist.gov/pubs/fips/205/final) |
| **Key encapsulation (KEM)** | Creates a new secret key for the holder of a public key, with a ciphertext that only the private key opens | ML-KEM-768, ML-KEM-1024, X25519MLKEM768 | [FIPS 203](https://csrc.nist.gov/pubs/fips/203/final), [NIST SP 800-227](https://csrc.nist.gov/pubs/sp/800/227/final) |
| **Key exchange** | The two sides of a connection agree on a secret key, as in the TLS 1.3 handshake | X25519MLKEM768 in TLS 1.3 | [RFC 8446](https://www.rfc-editor.org/rfc/rfc8446.html) |
| **Post-quantum hybrid** | A post-quantum and a classical algorithm combined, so that an attacker must break both. The IETF calls this a *PQ/T hybrid* (post-quantum/traditional). We do not write "hybrid" alone, because it also names the combination of asymmetric and symmetric algorithms | X25519MLKEM768: ML-KEM-768 with X25519 | [RFC 9794](https://www.rfc-editor.org/rfc/rfc9794.html) |
| **Security category** | NIST's levels 1 to 5 of strength against attack, including by quantum computers. Category 3 is as hard to break as AES-192, category 5 as AES-256 | ML-KEM-768 and ML-DSA-65: 3. ML-KEM-1024, ML-DSA-87 and AES-256: 5 | [NIST IR 8547](https://csrc.nist.gov/pubs/ir/8547/final) |
| **Data key** | The symmetric key that encrypts one value or file | | |
| **Public-key envelope** | Mode B: a new data key for each value, delivered by key encapsulation to the reader's public key; the value itself is encrypted with a symmetric algorithm. A form of hybrid public-key encryption in the general sense, not the HPKE standard | X25519MLKEM768 with AES-256-CTR | General idea: [RFC 9180](https://www.rfc-editor.org/rfc/rfc9180.html) |
| **Blind index** | A keyed hash of a normalised value, so that equal values can be found without decrypting | HMAC-SHA512 | |
