---
title: Java
description: PQC Agility for Java, in progress - what works, the path forward, and how it will be deployed.
---

:::caution[In progress]
The Java package is not released yet: nothing is on Maven Central. Its source is on [GitHub](https://github.com/pqc-agility/pqc-agility-java) once published there. This page describes what works and the decided path, so you can plan for it.
:::

## What works today

* The same API as the other languages, over the Rust core's C library: `Engine`, `Provisioning` and `Erasure` (with PostgreSQL and a secrets store) and `Core` (keys you supply, no database), each `AutoCloseable` and safe to share between threads.
* Java 17 and later, tested on Java 17, 21 and 25, on Linux with glibc and on Alpine Linux (musl), and against PostgreSQL 19 over TLS.
* Failed calls throw `PqcaException` with a stable `reason()`, such as `key_not_found` or `verification_failed`.

## The path forward

Each step is taken when its condition holds; applications do not change their code for any of them.

| Step | What | When |
| :--- | :--- | :--- |
| Now | The binding through [JNA](https://github.com/java-native-access/jna), for Java 17 and later | Done |
| First beta | Maven Central under `dev.pqcagility`: `pqc-agility` (the API), and the core's C library as `pqc-agility-native-all` or one artifact per platform; tested in Spring Boot, ActiveJ and servlet containers | After the framework and deployment tests |
| Later | A loader through the Foreign Function and Memory API (`java.lang.foreign`) for Java 22 and later, in the same JAR, with the same API | After measurements show a gain over JNA |
| Later | A native backend with the JDK's own ML-KEM and ML-DSA (Java 24 and later), chosen per algorithm in the configuration; the Rust core stays the default | After it passes the same tests as the core, byte for byte |

Why JNA first: the Foreign Function and Memory API is final only from Java 22, and JNA serves Java 17 and later with one code path. Each call does cryptography or a database round trip, which takes far longer than JNA's own work per call.

## Frameworks and deployment

* **Spring Boot:** one `Engine` as a bean; Spring closes it on shutdown. With virtual threads, a native call holds its carrier thread for the whole call, database round trip included, so limit how many calls run at once (a semaphore or a fixed pool).
* **ActiveJ, Vert.x, Netty:** never call on the event loop; move calls to a worker pool (in ActiveJ, `Promise.ofBlocking`).
* **Servlets and JSP** (Tomcat, Jetty, Jakarta EE servers): use the library in servlets or the service layer, not in JSP pages; open it once and close it in `ServletContextListener.contextDestroyed`. Redeploying without restarting the server works, but each redeploy with JNA and the package inside the WAR leaves the old application in memory, held by JNA's cleaner thread (measured on Tomcat 11.0.30). Put both JARs in the server's shared library folder (Tomcat: `lib`), where at most one old copy stays, or restart on each deployment, as a container per application does.
* **Containers:** glibc images (for example Eclipse Temurin) and Alpine images work; the library comes from the native artifact, or from a path you set in `PQCA_LIBRARY`.
* **Native access:** on Java 22 and later, start the JVM with `--enable-native-access=ALL-UNNAMED` (or `=com.sun.jna` on the module path) to avoid a warning.
* **Not supported yet:** GraalVM native images.

The decisions are recorded in the specification's [language packages, Java](https://github.com/pqc-agility/spec/blob/main/docs/language-packages.md#9-java).
