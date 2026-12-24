---
title: PHP
description: Install PQC Agility for PHP with Composer and run a first example.
---

:::note
Version `0.1.0-beta.5` is on [Packagist](https://packagist.org/packages/pqc-agility/pqc-agility). It is a beta: good for evaluation and prototypes, not for production data yet.
:::

## What you need

* PHP 8.3 to 8.6, 64-bit, with the `ffi`, `json`, `zlib` and `openssl` extensions
* Linux (x86-64 or ARM64) with glibc 2.28 or later, or Alpine Linux; macOS; or Windows (x86-64)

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

The [guides](../guides/) show a complete PHP program for each workflow: fields and search, the public-key envelope, messages between organizations, the live CBOM, files, and the algorithms on their own. CI runs every one of them against PostgreSQL. In the [repository](https://github.com/pqc-agility/pqc-agility-php), run them with `examples/run.sh`. Erasure and key rotation are not in PHP yet.

## Web servers

By default, PHP allows FFI, its interface to native libraries, only on the command line and in preloaded files. Keep that setting and preload this package. The rest of your application then still cannot use FFI:

```ini title="php.ini"
opcache.preload=/path/to/vendor/pqc-agility/pqc-agility/preload.php
opcache.preload_user=www-data
```

PHP does not support preloading on Windows.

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

These servers keep PHP running between requests. Open one `Engine` or `Core` in each worker and use it for every request, so the database connection stays open too. Use the latest version: versions before `0.1.0-beta.3` slowly use more memory in such workers, and return errors after a database restart.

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

## Which class to use

| Class | Use it when |
| :--- | :--- |
| `Engine` | The library should read keys and policy from your database and secrets store |
| `Provisioning` | You set up keys, policies and partners, or export the live CBOM |
| `Core` | Your application does its own input and output, and hands keys to the library |

Failures throw `PqcaException` with a reason code and never include secrets. Create these objects in the request or worker that uses them: they cannot be used after `fork()`.

The [tests](https://github.com/pqc-agility/pqc-agility-php/tree/main/tests) show database fields, files and messages. For settings, see [Configuration](../configuration/).
