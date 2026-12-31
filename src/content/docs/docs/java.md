---
title: Java
description: "PQC Agility for Java from Maven Central: install, a first example, which class to use, frameworks and deployment, and plans."
---

:::note
Version `@VERSION@` is on [Maven Central](https://central.sonatype.com/artifact/dev.pqcagility/pqc-agility) under `dev.pqcagility`, every file signed. It is a beta: good for evaluation and prototypes, not for production data yet. Source: [GitHub](https://github.com/pqc-agility/pqc-agility-java).
:::

## What you need

* Java 17 or later; tested on Java 17, 21 and 25
* Linux (x86-64 or ARM64) with glibc or Alpine musl, macOS (x86-64 or ARM64), or Windows (x86-64)

No compiler: the package calls the Rust core's C library through [JNA](https://github.com/java-native-access/jna).

## Install

Two dependencies: the API, and the Rust core's C library for the platforms you run on. With Gradle:

```kotlin fragment
dependencies {
  implementation("dev.pqcagility:pqc-agility:@VERSION@")
  runtimeOnly("dev.pqcagility:pqc-agility-native-linux-x64-gnu:@VERSION@")
}
```

With Maven:

```xml
<dependency>
  <groupId>dev.pqcagility</groupId>
  <artifactId>pqc-agility</artifactId>
  <version>@VERSION@</version>
</dependency>
<dependency>
  <groupId>dev.pqcagility</groupId>
  <artifactId>pqc-agility-native-linux-x64-gnu</artifactId>
  <version>@VERSION@</version>
  <scope>runtime</scope>
</dependency>
```

| Platform | Native artifact |
| :--- | :--- |
| Linux x86-64 (glibc / Alpine musl) | `pqc-agility-native-linux-x64-gnu` / `-linux-x64-musl` |
| Linux ARM64 (glibc / Alpine musl) | `pqc-agility-native-linux-arm64-gnu` / `-linux-arm64-musl` |
| macOS (Intel / Apple Silicon) | `pqc-agility-native-darwin-x64` / `-darwin-arm64` |
| Windows x86-64 | `pqc-agility-native-win32-x64` |
| All seven (about 40 MB) | `pqc-agility-native-all` |

The package extracts the library to a private temporary folder and loads it only if its SHA-256 matches the list built into the package. To use a library of your own instead, set `PQCA_LIBRARY` to its path.

## First example

Sign a message with ML-DSA-65 and check it, with no database. With the two dependencies above in a Gradle `application` project:

```java title="src/main/java/Sign.java"
import dev.pqcagility.Core;
import java.nio.charset.StandardCharsets;
import java.util.Map;

public class Sign {
  public static void main(String[] args) {
    try (Core core = new Core(Map.of("config_version", 1, "profile", "development"))) {
      Core.KeyPair key = core.generateKey("ML-DSA-65");
      byte[] hello = "Hello".getBytes(StandardCharsets.UTF_8);
      byte[] signature = core.sign("ML-DSA-65", key.privateKey(), hello);

      System.out.println(core.verify("ML-DSA-65", key.publicKey(), hello, signature)); // true
      System.out.println(core.verify("ML-DSA-65", key.publicKey(),
          "Changed".getBytes(StandardCharsets.UTF_8), signature));                     // false
    }
  }
}
```

The complete Gradle file is on [Try it](../try-it/).

## Working examples

The [guides](../guides/) show a complete Java program for each workflow: fields and search, the public-key envelope, erasure, key rotation, messages between organizations, the live CBOM, files, and the algorithms on their own. CI runs every one of them against PostgreSQL 19 over TLS; [how to run them](../guides/#how-to-run-them).

## Which class to use

| Class | Use it when |
| :--- | :--- |
| `Engine` | The library should read keys and policy from your database and secrets store |
| `Provisioning` | You set up keys, policies and partners, run rotation jobs, or export the live CBOM |
| `Erasure` | You manage retention rules, legal holds and erasure requests |
| `Core` | Your application does its own input and output, and hands keys to the library |

Each is `AutoCloseable` and safe to share between threads. Failed calls throw `PqcaException` with a stable `reason()`, such as `key_not_found` or `verification_failed`.

## Configuration

`Engine`, `Provisioning` and `Erasure` take the [configuration](../configuration/) as a `Map`. To read it from a file, use any JSON library, or the package's own reader:

```java fragment
Map<String, Object> config = Json.readObject(Files.readString(Path.of("pqca.json"))); // dev.pqcagility.Json
```

## In applications

* **Spring Boot:** one `Engine` as a bean; Spring closes it on shutdown. Declare it in a `@Configuration` class, or as a `static` `@Bean` method if the same class injects it:

  ```java fragment
  @Bean(destroyMethod = "close")
  static Engine engine() throws IOException {
    return new Engine(Json.readObject(Files.readString(Path.of("pqca.json"))));
  }
  ```

  With virtual threads, a native call holds its carrier thread for the whole call, database round trip included, so limit how many calls run at once (a semaphore or a fixed pool).
* **ActiveJ, Vert.x, Netty:** never call on the event loop; move calls to a worker pool (in ActiveJ, `Promise.ofBlocking`).
* **Servlets and JSP** (Tomcat, Jetty, Jakarta EE servers): use the library in servlets or the service layer, not in JSP pages; open it once and close it in `ServletContextListener.contextDestroyed`. Redeploying without restarting the server works, but each redeploy with JNA and the package inside the WAR leaves the old application in memory, held by JNA's cleaner thread (measured on Tomcat 11.0.30). Put both JARs in the server's shared library folder (Tomcat: `lib`), where no old copy stays, or restart on each deployment, as a container per application does.
* **Containers:** glibc images (for example Eclipse Temurin) and Alpine images work; the library comes from the native artifact, or from a path you set in `PQCA_LIBRARY`.
* **Native access:** on Java 22 and later, start the JVM with `--enable-native-access=ALL-UNNAMED` (or `=com.sun.jna` on the module path) to avoid a warning.
* **Not supported yet:** GraalVM native images.

## Decrypted values in memory

The Rust core wipes its own copies of keys and plaintext when it frees them. In Java, a value you open arrives as a `byte[]`, decoded from a `String`. You can zero the `byte[]` with `Arrays.fill(value, (byte) 0)` once you are done, but the `String` stays in memory until the garbage collector reuses it, and cannot be wiped. So keep plaintext only as long as you need it, never log it, and let the operating system protect the rest: no swap or encrypted swap, and no core dumps in production.

## Plans

Each step is taken when its condition holds; applications do not change their code for any of them.

| Step | What | When |
| :--- | :--- | :--- |
| Now | The binding through [JNA](https://github.com/java-native-access/jna), for Java 17 and later | Done |
| First beta | Maven Central under `dev.pqcagility`: `pqc-agility` (the API), and the core's C library as `pqc-agility-native-all` or one artifact per platform; tested in Spring Boot, ActiveJ and servlet containers | Done: `0.1.0-beta.8` |
| Later | A loader through the Foreign Function and Memory API (`java.lang.foreign`) for Java 22 and later, in the same JAR, with the same API | After measurements show a gain over JNA |
| Later | A native backend with the JDK's own ML-KEM and ML-DSA (Java 24 and later), chosen per algorithm in the configuration; the Rust core stays the default | After it passes the same tests as the core, byte for byte |

Why JNA first: the Foreign Function and Memory API is final only from Java 22, and JNA serves Java 17 and later with one code path. Each call does cryptography or a database round trip, which takes far longer than JNA's own work per call.

The decisions are recorded in the specification's [language packages, Java](https://github.com/pqc-agility/spec/blob/main/docs/language-packages.md#9-java).
