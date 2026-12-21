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

Every value is encrypted and then signed, or authenticated with a keyed hash. When it is read, the signature is checked **before** anything is decrypted. A value that was changed, or moved to another row or table, is refused.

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

## Rotation

To change an algorithm, add a key version, let new values use it, and move the old values in batches. Check them before you retire the old version. The application code stays the same.
