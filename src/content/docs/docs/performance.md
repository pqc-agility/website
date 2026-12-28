---
title: Performance
description: How fast PQC Agility protects, opens and searches fields with PostgreSQL, MySQL and MariaDB, from Rust, Python and PHP, inside PHP servers, with keys in OpenBao, over hours and under memory checks, and how we measured it.
---

How fast is the library when it protects, opens and searches a field? How far does it scale, what do Python and PHP add, and does memory stay level? We measured versions `0.1.0-beta.4` (21 and 22 December 2026) and `0.1.0-beta.5` (24 December 2026) on a laptop. Use these numbers to plan, then measure with your own servers: every script is public.

The tables of operations, times and algorithms below are from `0.1.0-beta.4`; the sections from [How far it scales](#how-far-it-scales) on are from `0.1.0-beta.5`.

:::tip[In short]
* **Under a millisecond per field** at the median, with the database on the same computer: about 30,000 opens and 12,000 to 15,000 protects a second with the shared key, and about 18,500 opens and 8,000 to 9,500 protects with the public-key envelope, on one 8-core computer.
* **In your application, the network decides.** Protecting a field takes 2 round trips to PostgreSQL and opening one takes 1, so keep the database close and the `Engine` open.
* **Python and PHP add little** with a few workers (0 to 22% fewer operations than Rust); in Python, scale with processes, not threads.
* **Steady and correct over time:** 8 hours with every database connection cut every 30 minutes gave no wrong values in about 41.5 million rounds, recovered by itself, and did not leak memory. No errors up to 256 threads.

The details follow, with how we measured.
:::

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

## How far it scales

With `0.1.0-beta.5`, we went on to 128 and 256 threads, with one database connection each, the shared key and the public-key envelope.

* **The most at 16 threads**, with all three databases: about 30,000 opens and 12,000 to 15,000 protects a second with the shared key; about 18,500 opens and 8,000 to 9,500 protects with the public-key envelope.
* **No errors up to 256 threads**, and 75 to 100% of that throughput. But calls wait: 99% of them took under 1 to 5 ms with 16 threads, and up to 30 to 240 ms with 256.
* **What it means for you:** on this 8-core computer, more than about 4 calls at a time per core only made calls queue. A larger server moves that point. Size pools and workers to your cores, not to your peak number of users.
* **No slower than `0.1.0-beta.4`**, at the same thread counts: within 3% with all three databases. (PostgreSQL first measured 6% lower; measured again with nothing else running on the computer, it came within 2%.)

## The first call, and post-quantum TLS

A new `Engine` has no connection and no keys in memory. Its first call connects over TLS and reads its key. That is what PHP-FPM pays on every request. The median, and the time 99% of first calls stayed under, in milliseconds:

| Database | Shared key | Public-key envelope |
| :--- | ---: | ---: |
| PostgreSQL 19.0, TLS key exchange X25519MLKEM768 *(post-quantum hybrid)* | 18.9 / 27.0 | 24.4 / 34.0 |
| PostgreSQL 19.0, TLS key exchange X25519 only *(classical)* | 18.4 / 26.1 | 23.8 / 32.1 |
| MySQL 8.4 | 10.4 / 17.5 | 14.6 / 19.7 |
| MariaDB 12.3.3 | 12.1 / 18.5 | 16.0 / 22.5 |
| PostgreSQL 19.0, keys in OpenBao 2.7.3 | 25.0 / 32.8 | 32.4 / 42.1 |

* **Post-quantum key exchange costs no measurable time:** 0.5 ms more, within the variation. Turn it on ([Protect Now](../../protect-now/)).
* MySQL and MariaDB connect faster here, but their standard images offer no post-quantum key exchange at all ([support matrix](../backend-support/)).
* **Keep the engine open** where your server allows it: after the first call, an open takes well under 1 ms.

## Keys in OpenBao

With the keys in OpenBao 2.7.3 (KV version 2, over TLS) instead of the database, and PostgreSQL 19.0 for the data:

* **With the key cache** (300 seconds, the default): as fast as with the keys in the database, within 2 to 6%, from 1 to 64 threads.
* **Without it** (`cache.key_ttl_seconds` 0, every call reads its keys): about 12 ms a call with the shared key and 16 ms with the envelope, and no more than about 500 calls a second with any number of threads.
* **Keep the cache on.** A shorter time, such as 30 seconds, still saves almost every read, and a revoked key stops being used sooner.

## Python and PHP

The same operations, databases and computer, through the Python package (3.14, cffi) and the PHP package (8.6, FFI). Compared with Rust:

| Workers | PHP, processes | Python, processes | Python, threads in one process |
| :--- | :--- | :--- | :--- |
| 1 to 4 | 0 to 14% fewer operations | 4 to 15% fewer | 1 to 22% fewer |
| 16 to 64 | 4 to 20% fewer | 4 to 36% fewer | 16 to 75% fewer |
| Memory per worker | 19 to 28 MB | 26 to 32 MB | 25 to 47 MB in all |

* **The bindings add little.** Their own work per call (the request and the answer) shows only when every CPU is busy.
* **In Python, scale with processes** (Gunicorn or uWSGI workers). Python runs one thread at a time, so threads sharing an engine level off at about 6,000 to 9,000 operations a second. Up to about 4 threads they do as well as processes.
* **30 minutes, both at once:** 8 Python and 8 PHP processes against one PostgreSQL, each at 60 rounds a second (protect, search, open, checked). 1,684,366 correct rounds, no errors, and memory level from the first minute to the last: 25 MB per Python process, 19 MB per PHP process.

## PHP servers under load

The PHP package inside five servers, each with 4 workers. Every request protects a field and opens it again with PostgreSQL over TLS. A load generator kept 10 to 500 connections busy, 15 seconds at each level, three times.

| Server | Requests a second, 10 connections | Median / 99% ms | Requests a second, 500 connections | Memory of the server |
| :--- | ---: | ---: | ---: | ---: |
| Swoole 6.3 | 2,727 | 3.3 / 8.1 | 2,778 | 240 to 253 MB |
| Workerman 5.2 | 2,507 | 3.2 / 10.5 | 2,654 | 114 MB |
| AMPHP 3.4 | 2,576 | 3.5 / 10.3 | 2,478 | 377 to 404 MB |
| FrankenPHP 1.14, worker mode | 1,779 | 5.4 / 9.6 | 2,242 | 104 to 158 MB |
| PHP-FPM with nginx | 155 | 66 / 89 | 153 | 123 to 126 MB |

* **No errors and no wrong values** at any level, in 75 measurements.
* **Keep the `Engine` open: 15 to 18 times the throughput.** Servers that keep PHP running answered 2,200 to 2,800 requests a second. PHP-FPM, which connects over TLS and reads the key on every request, about 150. If you stay on PHP-FPM, keep the database close and the requests that protect or open data few.
* **The four long-running servers do about the same**, because the work is the library's and the database's. More workers and CPUs raise the ceiling; past it, requests wait in line (a median of 180 to 220 ms at 500 connections) rather than fail.
* **AMPHP needs two settings:** `withTcpNoDelay()`, or each answer on a kept-alive connection can wait about 40 ms (215 requests a second instead of 2,372), and a higher `connectionLimitPerIp` behind a proxy. See [PHP](../php/#workerman-swoole-amphp-and-frankenphp).

Versions: PHP 8.6.1 (Swoole: 8.5.14), Swoole 6.3.2, Workerman 5.2.4, amphp/http-server 3.4.10, FrankenPHP 1.14.2, nginx 1.26.3, oha 1.17.0. RoadRunner is not measured yet. [The load test](https://github.com/pqc-agility/pqc-agility-php/tree/main/benchmarks) runs with one command.

## Memory safety checks

Rust prevents most memory errors, but a library used from Python and PHP crosses into C. We check that boundary from both sides:

* **In the code:** `unsafe` Rust is allowed only in the C interface, and a check fails the build if it appears anywhere else. Handles are numbers, not memory addresses: a copied, closed or forked handle is refused, never followed.
* **Under Valgrind**, which reports every invalid read or write, use of freed memory, bad free and leak: the C interface's tests in CI with every code change, and on 24 December 2026 the Python and PHP packages' tests (closing handles while other threads use them, forked children, the database) and their benchmarks.
* **The result:** no invalid memory access anywhere, and no memory lost by the library in any main process. The only reports were in Python's fork tests: a child that ends with `os._exit()` frees nothing, so its thread's random generator state stays allocated. That is how `fork()` works, not a leak.
* **Over hours:** the [8-hour run](#eight-hours-without-a-break) and the 30-minute runs of Python and PHP kept memory level.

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

## When something fails

A library that protects data must fail safely: never a wrong value, a clear reason, no endless wait, and recovery without a restart. On 24 December 2026 we kept an `Engine` busy (8 threads, 320 rounds a second, every result checked) while we broke the database, OpenBao and the network in between, with a timeout of 2 seconds.

| What failed | PostgreSQL 19.0 | MySQL 8.4 and MariaDB 12.3.3 |
| :--- | :--- | :--- |
| The database froze for 15 s | Failed calls ended within 3.1 s; back 1 s after it answered again | Within 2.0 s; back at once |
| All connections reset | Failed at once; back at once | Failed at once; back after 1 s |
| The database unreachable for 10 s | Failed at once; back at once | Failed at once; back after 1 s |
| Connections held without an answer for 15 s | Within 3.1 s; back after 1 s | Within 2.0 s; back after 1 s |
| The database restarted, at a new address | Back 2 s after the restart | Back 2 to 3 s after the restart |

* **No wrong value** in 370,922 checked rounds, including values protected earlier and opened again.
* **Every failure had a reason** your application can act on: `store_unavailable` (try again shortly), `store_busy` (the pool was full while the database did not answer), `store_refused` (a configuration or permission problem: do not repeat). None looked like tampering or a wrong key.
* **No call waited** much past its timeout, and **no restart was needed** to recover.
* **A key rotation under faults** worked: every step of rotating 200 values failed cleanly while the database was cut off or cut in the middle of a call, and worked when repeated. Afterwards every value opened under the new key and was found by search, and the audit chain matched signed checkpoints from before and after.
* **Distance costs time, not correctness.** With 10 ms added to each round trip, a round (protect, search and two opens) took about 70 ms with PostgreSQL and 120 ms with MySQL and MariaDB, which need more round trips. No errors.
* **Python and PHP** pass these errors on as `PqcaError` and `PqcaException` with the same reasons, within the same times.

**Keys in OpenBao.** With the key cache on (300 seconds, the default), the engine went on without a single error while OpenBao was frozen, cut off, 50 ms away or sealed: it used its cached keys. Calls failed only after the keys had expired during a long OpenBao restart, and worked again 1 second after OpenBao was unsealed. With the cache off, each failing call ended within 6.5 seconds (the client tries 3 times), and a revoked token gave `store_refused` at once.

So: **keep the key cache on**, **retry once after `store_unavailable`**, and see [what to set](../configuration/#when-something-fails). [The scripts and every second of these runs](https://github.com/pqc-agility/pqc-agility-rust/tree/main/benchmarks) are public.

## How we measured

* **Computer:** AMD Ryzen 7 250 (8 cores), Windows 11. The databases and the test ran in Linux containers that shared 8 virtual CPUs. Other programs there used about 5% of the CPU.
* **Field:** 20 bytes, "sensitive, searchable".
* **Database:** one at a time, over TLS, with default settings and one connection per thread. Keys were in the library's memory.
* **Not included:** your application's own query that stores or reads the protected value.
* **Repetitions:** 3 seconds each, three times. The tables show the middle result.
* **Category 5:** measured on 22 December 2026 with the code of the long run below. The category 3 envelope, measured again in the same session, came within 3% of its results here.
* **One part of the envelope:** measured on 22 December 2026 with the same code. The shared key and the public-key envelope, measured again in the same session, came within 3% of their results here.
* **The long run:** 8 hours, 00:14 to 08:15, at a fixed rate well below the most the computer could do.
* **When something fails:** the faults came from [Toxiproxy](https://github.com/Shopify/toxiproxy) 2.12.0 between the library and each server, and from freezing and restarting their containers. Restarts were measured with the library connecting directly, because Toxiproxy itself held up new connections after a restart.
* **`0.1.0-beta.5`:** 24 December 2026, the same computer, library code of commit `fbafb04` (`0.1.0-beta.5` and one later addition these operations do not use). Databases allowed 600 connections. Python 3.14.11 with cffi 2.0.0, PHP 8.6.1.

This is not a comparison of databases: they were not tuned. The [scripts and all results, including the minute-by-minute log of the long run,](https://github.com/pqc-agility/pqc-agility-rust/tree/main/benchmarks) are public, so you can run the same test yourself. So are those of [Python](https://github.com/pqc-agility/pqc-agility-python/tree/main/benchmarks) and [PHP](https://github.com/pqc-agility/pqc-agility-php/tree/main/benchmarks), with the PHP servers' load test.
