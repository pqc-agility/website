---
title: PHP
description: Install PQC Agility for PHP with Composer and run a first example.
---

:::note
Version `0.1.0-beta.2` is on [Packagist](https://packagist.org/packages/pqc-agility/pqc-agility). It is a beta: good for evaluation and prototypes, not for production data yet.
:::

## What you need

* PHP 8.3 to 8.6, 64-bit, with the `ffi`, `json`, `zlib` and `openssl` extensions
* Linux with glibc 2.28 or later (x86-64 or ARM64), macOS, or Windows (x86-64)

Alpine Linux is not supported yet. Use a Debian-based PHP image.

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

## Web servers

By default, PHP allows FFI, its interface to native libraries, only on the command line and in preloaded files. Keep that setting and preload this package. The rest of your application then still cannot use FFI:

```ini title="php.ini"
opcache.preload=/path/to/vendor/pqc-agility/pqc-agility/preload.php
opcache.preload_user=www-data
```

PHP does not support preloading on Windows.

## Which class to use

| Class | Use it when |
| :--- | :--- |
| `Engine` | The library should read keys and policy from your database and secrets store |
| `Provisioning` | You set up keys, policies and partners, or export the live CBOM |
| `Core` | Your application does its own input and output, and hands keys to the library |

Failures throw `PqcaException` with a reason code and never include secrets. Create these objects in the request or worker that uses them: they cannot be used after `fork()`.

The [tests](https://github.com/pqc-agility/pqc-agility-php/tree/main/tests) show database fields, files and messages. For settings, see [Configuration](../configuration/).
