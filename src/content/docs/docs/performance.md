---
title: Performance
description: How fast PQC Agility protects, opens and searches fields with PostgreSQL, MySQL and MariaDB, and how we measured it.
---

How fast is the library when it protects, opens and searches a field? We measured version `0.1.0-beta.4` on 21 December 2026, on a laptop. Use these numbers to plan, then measure with your own servers.

## Two sets of algorithms

Both are meant to resist quantum computers. They serve different needs:

| Name on this page | Algorithms | Useful when |
| :--- | :--- | :--- |
| **Symmetric** | AES-256-CTR with HMAC-SHA512 | The same organisation protects and opens the data |
| **Asymmetric** | X25519MLKEM768 to protect the AES-256-CTR key, and ML-DSA-65 signatures | Someone else must be able to check who protected the data, or to protect data without being able to open it |

Search uses HMAC-SHA512 in both cases.

## Operations per second

With 16 threads, which gave the best results on this computer:

| Algorithms | Operation | PostgreSQL 19.0 | MySQL 8.4 | MariaDB 12.3.3 |
| :--- | :--- | ---: | ---: | ---: |
| Symmetric | Protect | 13,500 | 15,300 | 14,500 |
| Symmetric | Open | 31,600 | 32,200 | 30,600 |
| Symmetric | Search | 16,500 | 16,600 | 15,200 |
| Asymmetric | Protect | 8,800 | 9,600 | 9,400 |
| Asymmetric | Open | 19,200 | 19,200 | 18,600 |

## Time for one operation

With one thread, in milliseconds. The first number is the median; 99% of the operations were faster than the second.

| Algorithms | Operation | PostgreSQL 19.0 | MySQL 8.4 | MariaDB 12.3.3 |
| :--- | :--- | ---: | ---: | ---: |
| Symmetric | Protect | 0.72 / 1.21 | 0.91 / 2.10 | 0.90 / 1.91 |
| Symmetric | Open | 0.33 / 0.62 | 0.43 / 0.89 | 0.44 / 0.87 |
| Symmetric | Search | 0.65 / 1.13 | 0.86 / 1.82 | 0.88 / 1.95 |
| Asymmetric | Protect | 0.98 / 1.71 | 1.16 / 2.38 | 1.16 / 2.39 |
| Asymmetric | Open | 0.46 / 0.83 | 0.57 / 1.07 | 0.58 / 1.31 |

## What to expect in your application

* **The network matters most.** Here the database was on the same computer. On another server, every round trip adds the network delay. With PostgreSQL, protecting a field takes 2 round trips and opening one takes 1. See [Configuration](../configuration/#when-the-database-is-on-another-server).
* **More threads help only while the CPU has room.** With 64 threads, the results were lower than with 16.
* **The asymmetric algorithms cost speed.** They took 22 to 39% of the throughput in these tests, compared with symmetric algorithms only. Choose by who must open or check the data, not by speed alone.

## How we measured

* **Computer:** AMD Ryzen 7 250 (8 cores), Windows 11. The databases and the test ran in Linux containers that shared 8 virtual CPUs. Other programs there used about 5% of the CPU.
* **Field:** 20 bytes, "sensitive, searchable".
* **Database:** one at a time, over TLS, with default settings and one connection per thread. Keys were in the library's memory.
* **Not included:** your application's own query that stores or reads the protected value.
* **Repetitions:** 3 seconds each, three times. The tables show the middle result.

This is not a comparison of databases: they were not tuned. The [scripts and all results](https://github.com/pqc-agility/pqc-agility-rust/tree/main/benchmarks) are public, so you can run the same test yourself.
