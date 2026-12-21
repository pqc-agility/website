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

Every value is encrypted and then signed, or authenticated with a keyed hash. When it is read, that signature or keyed hash is checked **before** anything is decrypted. A value that was changed, or moved to another row or table, is refused.

## Key label and key version

Policy ties each protected column to a **key label**, such as `customer-data`. Each label has numbered versions. New values use the current version, and every stored value records the version that protected it. That is what makes a gradual change possible.

## Three ways to encrypt

| Mode | How it works | Good for |
| :--- | :--- | :--- |
| A, purpose key | One key per purpose | Most fields |
| B, key encapsulation | Anyone with the public key can write; only the holder of the private key can read | Collecting data in places that must not read it |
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
