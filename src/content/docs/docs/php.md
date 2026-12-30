---
title: PHP
description: Install PQC Agility for PHP with Composer and run a first example.
---

:::note
Version `@VERSION@` is on [Packagist](https://packagist.org/packages/pqc-agility/pqc-agility). It is a beta: good for evaluation and prototypes, not for production data yet.
:::

## What you need

* PHP 8.3 to 8.6, 64-bit, with the `ffi`, `json`, `zlib` and `openssl` extensions
* Linux (x86-64 or ARM64) with glibc 2.28 or later, or Alpine Linux; macOS; or Windows (x86-64)

The official Docker images include `json`, `zlib` and `openssl` but not FFI; add it, with your database driver, in your Dockerfile:

```dockerfile
RUN apt-get update && apt-get install -y libffi-dev libpq-dev \
 && docker-php-ext-install ffi pdo_pgsql && docker-php-ext-enable opcache
```

On the Alpine images: `apk add libffi-dev postgresql-dev` before the same `docker-php-ext-install`.

## Install

```bash
composer require pqc-agility/pqc-agility:^0.1@beta
vendor/bin/pqca-install
```

The second command downloads the native library for your platform and checks its SHA-256 before installing it. Composer removes the library when it updates the package, so let your application's `composer.json` run it each time:

```json title="composer.json"
"scripts": {
    "post-install-cmd": "pqca-install",
    "post-update-cmd": "pqca-install"
}
```

## First example

This makes an ML-DSA-65 key, signs a message and checks the signature. It needs no database.

```php title="sign.php"
<?php
require 'vendor/autoload.php';

use PqcAgility\Core;

$core = new Core(['config_version' => 1, 'profile' => 'development']);
$key = $core->generateKey('ML-DSA-65');
$signature = $core->sign('ML-DSA-65', $key['secret'], 'Hello');

var_dump($core->verify('ML-DSA-65', $key['public'], 'Hello', $signature));   // bool(true)
var_dump($core->verify('ML-DSA-65', $key['public'], 'Changed', $signature)); // bool(false)
```

```bash
php sign.php
```

## Working examples

The [guides](../guides/) show a complete PHP program for each workflow: fields and search, the public-key envelope, erasure, key rotation, messages between organizations, the live CBOM, files, and the algorithms on their own. CI runs every one of them against PostgreSQL. In the [repository](https://github.com/pqc-agility/pqc-agility-php), run them with `examples/run.sh`.

## Which class to use

| Class | Use it when |
| :--- | :--- |
| `Engine` | The library should read keys and policy from your database and secrets store |
| `Provisioning` | You set up keys, policies and partners, run rotation jobs, or export the live CBOM |
| `Erasure` | You manage retention rules, legal holds and erasure requests |
| `Core` | Your application does its own input and output, and hands keys to the library |

Failures throw `PqcaException` with a reason code and never include secrets. Create these objects in the request or worker that uses them: they cannot be used after `fork()`.

The [tests](https://github.com/pqc-agility/pqc-agility-php/tree/main/tests) show database fields, files and messages. For settings, see [Configuration](../configuration/).

## In applications

By default, PHP allows FFI, its interface to native libraries, only on the command line and in preloaded files. Keep that setting and preload this package. The rest of your application then still cannot use FFI:

```ini title="php.ini"
opcache.preload=/path/to/vendor/pqc-agility/pqc-agility/preload.php
opcache.preload_user=www-data
```

PHP does not support preloading on Windows.

Without preloading, a web request fails with `unsupported: PHP allows FFI here only in preloaded files`. The command line needs no preloading, so setup scripts and workers run as they are.

**During development**, PHP's built-in server preloads the same way:

```bash
php -d opcache.enable=1 -d opcache.enable_cli=1 \
    -d opcache.preload=vendor/pqc-agility/pqc-agility/preload.php -d opcache.preload_user="$USER" \
    -S 127.0.0.1:8080 -t public
```

**Configuration from a file:** `new Engine(json_decode(file_get_contents('pqca.json'), true, flags: JSON_THROW_ON_ERROR))`. Each part connects under its own environment prefix (`database.env_prefix`). PDO returns `bigint` columns as integers, so the stored form goes back to `openField` as read.

### PHP-FPM with nginx

nginx needs no special setting. Put the two lines above in the `php.ini` that PHP-FPM uses, and restart PHP-FPM after every update of the package, because preloaded files are read only at the start.

Each request opens its own `Engine`, and with it a database connection. Create one `Engine` and use it for the whole request:

| Step in a request | Median time |
| :--- | :--- |
| First protected field, including the TLS connection to PostgreSQL | 15 to 27 ms |
| Opening a field after that | about 1 ms |

We measured this on 21 December 2026 on GitHub's test machines, with an unoptimized build of the library and PostgreSQL on the same machine. Your numbers will differ, so measure your own.

[This test](https://github.com/pqc-agility/pqc-agility-php/blob/main/tests/web/fpm.sh) runs on PHP 8.3 to 8.6 with every code change. It also checks that parallel requests succeed, that the workers' memory does not grow, and that the application itself cannot use FFI.

### Workerman, Swoole, AMPHP and FrankenPHP

These servers keep PHP running between requests. Open one `Engine` or `Core` in each worker and use it for every request, so the database connection stays open too.

| Server | Where to open it | Good to know |
| :--- | :--- | :--- |
| Workerman | In `onWorkerStart` | Command-line PHP allows FFI, so no preloading is needed |
| Swoole | `Core` in `workerStart`, `Engine` in task workers | An `Engine` waits for the database, which would stop the other coroutines of a normal worker |
| AMPHP (Revolt event loop) | `Core` in each server process, `Engine` in amphp/parallel workers | An `Engine` waits for the database, and a PHP FFI call does not give the event loop back meanwhile, so on the event loop it would hold up every other request. Turn on `TCP_NODELAY` (`withTcpNoDelay()` on the `BindContext`), or each answer on a kept-alive connection can wait about 40 ms. Behind a proxy, raise `connectionLimitPerIp` (10 by default): every request then comes from the proxy's address |
| FrankenPHP, worker mode | Before the request loop of the worker script | Preload the package, as above |

An object opened before the server starts its workers is refused there with the reason `forked`.

We test each of them with 2,000 requests, 16 at a time, and then with 1,200 requests that use PostgreSQL while it ends idle connections. For AMPHP we also check that the event loop keeps answering while every worker is busy for two seconds. [The test servers](https://github.com/pqc-agility/pqc-agility-php/tree/main/tests/servers) are short examples to start from.

How many requests a second each of them answers with the database, and how php-fpm compares: [PHP servers under load](../performance/#php-servers-under-load).

RoadRunner is not tested yet.

## Decrypted values in memory

The Rust core wipes its own copies of keys and plaintext when it frees them. In PHP, a value you open arrives as a string, decoded from another string: ordinary values that stay in memory until PHP reuses it, and that cannot be wiped. So keep plaintext only as long as you need it, never log it, and let the operating system protect the rest: no swap or encrypted swap, and no core dumps in production.
