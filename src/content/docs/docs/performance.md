---
title: Performance
description: How fast PQC Agility protects, opens and searches fields with PostgreSQL, MySQL and MariaDB, how it held up over 8 hours, and how we measured it.
---

How fast is the library when it protects, opens and searches a field? We measured version `0.1.0-beta.4` on 21 December 2026, on a laptop. Use these numbers to plan, then measure with your own servers.

## Two sets of algorithms

Both are meant to resist quantum computers. They differ in how the data key is obtained and in how a value is authenticated. See [Terms we use](../concepts/#terms-we-use).

| | Shared key | Public-key envelope |
| :--- | :--- | :--- |
| **Encryption** | AES-256-CTR *(symmetric)* | AES-256-CTR *(symmetric)* |
| **Data key** | One secret key per purpose, shared by writers and readers | A new key for each value, by X25519MLKEM768 key encapsulation to the reader's public key *(asymmetric, post-quantum hybrid)* |
| **Authentication** | HMAC-SHA512 message authentication code *(symmetric)* | ML-DSA-65 digital signature *(asymmetric)* |
| **Search** | HMAC-SHA512 blind index *(symmetric)* | HMAC-SHA512 blind index *(symmetric)* |
| **Useful when** | The same organisation protects and opens the data | Others must be able to check who protected the data, or a writer must not be able to open it |

## Operations per second

With 16 threads, which gave the best results on this computer:

| Algorithms | Operation | PostgreSQL 19.0 | MySQL 8.4 | MariaDB 12.3.3 |
| :--- | :--- | ---: | ---: | ---: |
| Shared key | Protect | 13,500 | 15,300 | 14,500 |
| Shared key | Open | 31,600 | 32,200 | 30,600 |
| Shared key | Search | 16,500 | 16,600 | 15,200 |
| Public-key envelope | Protect | 8,800 | 9,600 | 9,400 |
| Public-key envelope | Open | 19,200 | 19,200 | 18,600 |

## Time for one operation

With one thread, in milliseconds. The first number is the median; 99% of the operations were faster than the second.

| Algorithms | Operation | PostgreSQL 19.0 | MySQL 8.4 | MariaDB 12.3.3 |
| :--- | :--- | ---: | ---: | ---: |
| Shared key | Protect | 0.72 / 1.21 | 0.91 / 2.10 | 0.90 / 1.91 |
| Shared key | Open | 0.33 / 0.62 | 0.43 / 0.89 | 0.44 / 0.87 |
| Shared key | Search | 0.65 / 1.13 | 0.86 / 1.82 | 0.88 / 1.95 |
| Public-key envelope | Protect | 0.98 / 1.71 | 1.16 / 2.38 | 1.16 / 2.39 |
| Public-key envelope | Open | 0.46 / 0.83 | 0.57 / 1.07 | 0.58 / 1.31 |

## What to expect in your application

* **The network matters most.** Here the database was on the same computer. On another server, every round trip adds the network delay. With PostgreSQL, protecting a field takes 2 round trips and opening one takes 1. See [Configuration](../configuration/#when-the-database-is-on-another-server).
* **More threads help only while the CPU has room.** With 64 threads, the results were lower than with 16.
* **The public-key envelope costs speed.** Compared with the shared key, it gave 22 to 29% fewer operations per second with 1 or 4 threads, and 35 to 41% fewer when the CPU was busy with 16 or 64. Choose by who must open or check the data, not by speed alone.

## Eight hours without a break

Fast for a few seconds is not enough: a library must also stay correct and steady for hours, and recover when the database drops its connections. So we ran it for 8 hours, on 22 December 2026, with the same code plus one later MySQL change.

* **The load:** all three databases at the same time, each with its own client of 8 threads, at a steady 480 rounds a second. Each round protects a value, searches for it and opens it, and checks the results. Half of the rounds use the shared key and half the public-key envelope.
* **The disruption:** every 30 minutes, each database ended all of the client's connections, as a restart or a failover would.

| | PostgreSQL 19.0 | MySQL 8.4 | MariaDB 12.3.3 |
| :--- | ---: | ---: | ---: |
| Rounds, all correct | 13,822,625 | 13,822,704 | 13,822,688 |
| Errors, all at the moment of a cut | 72 | 12 | 6 |
| Time for one round, median | 2.1 ms | 2.5 ms | 2.6 ms |
| 99% of rounds faster than, in a typical minute | 3–4 ms | 3–4 ms | 3–4 ms |
| Client memory: start, highest, end | 10, 15, 15 MB | 40, 77, 66 MB | 40, 74, 58 MB |

What we found:

* **No wrong values** in about 41.5 million rounds.
* **The connections recovered by themselves.** The only errors came from the rounds that were using a connection at the moment it was ended. They failed safely, with the reason `store_unavailable`, and the next round worked. No restart was needed. Your application should [retry once after such an error](../configuration/).
* **The speed stayed the same** from the first hour to the last, including the minutes with a cut. Twice, all three databases slowed down in the same minute, because other work was running on the same computer.
* **Memory did not leak.** Memory rose in the first hours and then levelled off. With MySQL and MariaDB, it went up and down. To be sure, we traced every allocation in a separate run with PostgreSQL, ending the connections every minute. Of 138 million allocations, the only ones not freed were 16.7 KB of data for threads still running when the program ended. The rise is memory that the Linux C library keeps for reuse after reconnections.
* **Open files and threads stayed level.**

## How we measured

* **Computer:** AMD Ryzen 7 250 (8 cores), Windows 11. The databases and the test ran in Linux containers that shared 8 virtual CPUs. Other programs there used about 5% of the CPU.
* **Field:** 20 bytes, "sensitive, searchable".
* **Database:** one at a time, over TLS, with default settings and one connection per thread. Keys were in the library's memory.
* **Not included:** your application's own query that stores or reads the protected value.
* **Repetitions:** 3 seconds each, three times. The tables show the middle result.
* **The long run:** 8 hours, 00:14 to 08:15, at a fixed rate well below the most the computer could do.

This is not a comparison of databases: they were not tuned. The [scripts and all results, including the minute-by-minute log of the long run,](https://github.com/pqc-agility/pqc-agility-rust/tree/main/benchmarks) are public, so you can run the same test yourself.
