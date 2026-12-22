---
title: Performance
description: How fast PQC Agility protects, opens and searches fields with PostgreSQL, MySQL and MariaDB, how it held up over 8 hours, and how we measured it.
---

How fast is the library when it protects, opens and searches a field? We measured version `0.1.0-beta.4` on 21 December 2026, on a laptop. Use these numbers to plan, then measure with your own servers.

## Three sets of algorithms

All are meant to resist quantum computers. They differ in how the data key is obtained, in how a value is authenticated, and in strength. See [Terms we use](../concepts/#terms-we-use).

| | Shared key | Public-key envelope | Public-key envelope, category 5 |
| :--- | :--- | :--- | :--- |
| **Encryption** | AES-256-CTR *(symmetric)* | AES-256-CTR *(symmetric)* | AES-256-CTR *(symmetric)* |
| **Data key** | One secret key per purpose, shared by writers and readers | A new key for each value, by X25519MLKEM768 key encapsulation to the reader's public key *(asymmetric, post-quantum hybrid)* | A new key for each value, by ML-KEM-1024 key encapsulation *(asymmetric, post-quantum only)* |
| **Authentication** | HMAC-SHA512 message authentication code *(symmetric)* | ML-DSA-65 digital signature *(asymmetric)* | ML-DSA-87 digital signature *(asymmetric)* |
| **Search** | HMAC-SHA512 blind index *(symmetric)* | HMAC-SHA512 blind index *(symmetric)* | HMAC-SHA512 blind index *(symmetric)* |
| **NIST security category** | 5 | 3 | 5 |
| **Stored with each value** | A 64-byte code | A 1,120-byte encapsulation and a 3,309-byte signature | A 1,568-byte encapsulation and a 4,627-byte signature |
| **Useful when** | The same organisation protects and opens the data | Others must be able to check who protected the data, or a writer must not be able to open it | The same, where a policy requires category 5, such as CNSA 2.0 |

Sizes are before Base64 or hex encoding. The shared key's category covers the algorithms; its keys reach the application over a connection, which needs [TLS 1.3 with post-quantum hybrid key exchange](../../protect-now/).

## Operations per second

With 16 threads, which gave the best results on this computer:

| Algorithms | Operation | PostgreSQL 19.0 | MySQL 8.4 | MariaDB 12.3.3 |
| :--- | :--- | ---: | ---: | ---: |
| Shared key | Protect | 13,500 | 15,300 | 14,500 |
| Shared key | Open | 31,600 | 32,200 | 30,600 |
| Shared key | Search | 16,500 | 16,600 | 15,200 |
| Public-key envelope | Protect | 8,800 | 9,600 | 9,400 |
| Public-key envelope | Open | 19,200 | 19,200 | 18,600 |
| Envelope, category 5 | Protect | 8,800 | 9,700 | 9,500 |
| Envelope, category 5 | Open | 18,300 | 18,400 | 17,500 |

## Time for one operation

With one thread, in milliseconds. The first number is the median; 99% of the operations were faster than the second.

| Algorithms | Operation | PostgreSQL 19.0 | MySQL 8.4 | MariaDB 12.3.3 |
| :--- | :--- | ---: | ---: | ---: |
| Shared key | Protect | 0.72 / 1.21 | 0.91 / 2.10 | 0.90 / 1.91 |
| Shared key | Open | 0.33 / 0.62 | 0.43 / 0.89 | 0.44 / 0.87 |
| Shared key | Search | 0.65 / 1.13 | 0.86 / 1.82 | 0.88 / 1.95 |
| Public-key envelope | Protect | 0.98 / 1.71 | 1.16 / 2.38 | 1.16 / 2.39 |
| Public-key envelope | Open | 0.46 / 0.83 | 0.57 / 1.07 | 0.58 / 1.31 |
| Envelope, category 5 | Protect | 0.99 / 1.67 | 1.14 / 1.90 | 1.15 / 1.90 |
| Envelope, category 5 | Open | 0.48 / 0.83 | 0.58 / 1.03 | 0.60 / 1.07 |

## What to expect in your application

* **The network matters most.** Here the database was on the same computer. On another server, every round trip adds the network delay. With PostgreSQL, protecting a field takes 2 round trips and opening one takes 1. See [Configuration](../configuration/#when-the-database-is-on-another-server).
* **More threads help only while the CPU has room.** With 64 threads, the results were lower than with 16.
* **The public-key envelope costs speed.** Compared with the shared key, it gave 22 to 29% fewer operations per second with 1 or 4 threads, and 35 to 41% fewer when the CPU was busy with 16 or 64. Choose by who must open or check the data, not by speed alone.
* **Category 5 costs storage more than speed.** Protecting was as fast as with the category 3 envelope. Opening was 1 to 6% slower with 4 or more threads, because an ML-DSA-87 signature takes longer to verify and each value is larger to read. Each value stores about 1.8 KB more.

## One part of the envelope

The public-key envelope gives two things, and each can be chosen alone. Key encapsulation keeps the writer from reading the data. A digital signature lets others check who wrote it. To see what each costs, we measured them separately.

All four sets encrypt with AES-256-CTR *(symmetric)* and search with an HMAC-SHA512 blind index *(symmetric)*. They differ in the data key and in the authentication:

| Set | Data key | Authentication | Can the writer read the data? | Who can check who wrote it? |
| :--- | :--- | :--- | :--- | :--- |
| **Shared key** | One secret key per purpose *(symmetric)* | HMAC-SHA512 message authentication code *(symmetric)* | Yes | Holders of the MAC key, who could also have written it |
| **Key encapsulation with HMAC** | A new key for each value, by X25519MLKEM768 key encapsulation *(asymmetric, post-quantum hybrid)* | HMAC-SHA512 message authentication code *(symmetric)* | No | Holders of the MAC key, who could also have written it |
| **Shared key with ML-DSA** | One secret key per purpose *(symmetric)* | ML-DSA-65 digital signature *(asymmetric)* | Yes | Anyone with the public key; only the signer could have written it |
| **Public-key envelope** | A new key for each value, by X25519MLKEM768 key encapsulation *(asymmetric, post-quantum hybrid)* | ML-DSA-65 digital signature *(asymmetric)* | No | Anyone with the public key; only the signer could have written it |

With key encapsulation and HMAC, the writer holds the reader's public key and also the secret MAC key. It suits a writer the readers trust, such as their own ingestion service.

Operations per second with 16 threads. The shared key and the public-key envelope are in [the first table](#operations-per-second):

| Algorithms | Operation | PostgreSQL 19.0 | MySQL 8.4 | MariaDB 12.3.3 |
| :--- | :--- | ---: | ---: | ---: |
| Shared key with ML-DSA | Protect | 9,600 | 10,800 | 10,700 |
| Shared key with ML-DSA | Open | 23,200 | 23,600 | 22,800 |
| Key encapsulation with HMAC | Protect | 11,100 | 12,500 | 12,300 |
| Key encapsulation with HMAC | Open | 22,600 | 22,700 | 22,200 |

* **Protecting:** the signature costs more. Compared with the shared key, adding ML-DSA-65 gave 22 to 28% fewer operations with 16 or 64 threads; adding X25519MLKEM768 key encapsulation gave 12 to 17% fewer.
* **Opening:** both cost about the same: 25 to 29% fewer with 16 or 64 threads.
* **Together** they make up the cost of the public-key envelope: 29 to 42% fewer.

## On Windows

The results above were measured on Linux. On Windows, the post-quantum algorithms are slower. aws-lc, the cryptographic library underneath, includes its optimised code for ML-KEM, ML-DSA and X25519 only on Linux and macOS; on Windows it uses portable C instead.

The cryptography alone, one call at a time, on the same computer: Windows 11 directly, and Linux in a container.

| Operation | Linux | Windows |
| :--- | ---: | ---: |
| AES-256-CTR, 20 bytes | 0.3 µs | 0.3 µs |
| HMAC-SHA512, 200 bytes | 1.5 µs | 1.7 µs |
| X25519MLKEM768 encapsulate / decapsulate | 53 / 46 µs | 302 / 247 µs |
| ML-KEM-1024 encapsulate / decapsulate | 24 / 26 µs | 79 / 91 µs |
| ML-DSA-65 sign / verify | 128 / 40 µs | 493 / 137 µs |
| ML-DSA-87 sign / verify | 148 / 68 µs | 604 / 221 µs |

* **Shared key:** the same speed on both.
* **Public-key envelope:** on Windows, protecting a value takes about 0.6 ms more processor time and opening one about 0.3 ms more. With category 5, about 0.5 ms and 0.2 ms more.
* **What to choose:** Windows is fine for development and for modest volumes. For servers that protect or open many values with the public-key envelope, use Linux or macOS.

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
* **Category 5:** measured on 22 December 2026 with the code of the long run below. The category 3 envelope, measured again in the same session, came within 3% of its results here.
* **One part of the envelope:** measured on 22 December 2026 with the same code. The shared key and the public-key envelope, measured again in the same session, came within 3% of their results here.
* **The long run:** 8 hours, 00:14 to 08:15, at a fixed rate well below the most the computer could do.

This is not a comparison of databases: they were not tuned. The [scripts and all results, including the minute-by-minute log of the long run,](https://github.com/pqc-agility/pqc-agility-rust/tree/main/benchmarks) are public, so you can run the same test yourself.
