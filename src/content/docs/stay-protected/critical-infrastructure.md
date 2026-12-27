---
title: Critical infrastructure
description: Post-quantum planning for power, water, cities, telecom and transport, where devices stay in service for decades and data moves between servers and the field.
---

**What needs long protection:** control and telemetry data, grid and network plans, customer and meter data, firmware and its signatures, and the keys of devices that stay in the field for 20 years or more. A device installed today with only classical cryptography may still be running when that cryptography can be broken.

## Do first

* **Inventory**, including the field: which devices, gateways and protocols use which algorithms, and which can be updated at all. [Tools and tips](../../protect-now/inventory/)
* **TLS 1.3 with [post-quantum hybrid key exchange](/docs/concepts/#terms-we-use)** wherever data crosses a network you do not control: between control centres, to the cloud, at the gateways in front of field networks. Devices that cannot be updated get a gateway that can, a separate network segment, a named owner and an end date. See [Protect Now](../../protect-now/).
* **Firmware signing:** plan for post-quantum signatures now, as devices must trust the update key for their whole life. CERT-In names LMS or XMSS ([NIST SP 800-208](https://csrc.nist.gov/pubs/sp/800/208/final)) for firmware and code signing. PQC Agility does not provide these stateful hash-based signatures; use a signing service that manages their state.

## Then

See [what every industry can use](../#what-every-industry-can-use) for the common part. In this sector, also consider:

| Need | What PQC Agility provides | What stays with you |
| :--- | :--- | :--- |
| Meter and customer data kept for years | Encrypted and signed fields; algorithms changed by policy and key rotation | Retention rules, access to the application |
| Devices that send data but should not read what others sent | Mode B, the [public-key envelope](/docs/concepts/#terms-we-use): a device writes with the reader's public key only | Device identity, provisioning of public keys |
| Changed values detected | Every value signed and checked before it is decrypted | What to do when a value is refused |
| Messages between operators, utilities and partners | Signed and encrypted messages bound to sender, receiver and endpoint, with duplicates refused | Partner agreements, channels |
| Proof of what cryptography runs where | A live cryptographic bill of materials (CBOM) | The inventory of devices and protocols outside the library |

Industry standards for operational technology have their own cryptography requirements and timelines, for example IEC 62443 (industrial automation) and IEC 62351 (power-system communication): check yours.

## Data between servers and devices, online and offline

Field devices and mobile workers are often offline, so data moves in batches when a connection returns. How data is synchronized is the application's design; what the library adds is that every record or change set is protected, changed data is refused, and duplicates are recognized.

**From servers to devices:**

| Approach | Pros | Cons |
| :--- | :--- | :--- |
| Full refresh: the device replaces its copy on every update | Simple; the device is always consistent with the server | Data intensive; slow on weak links |
| Changes only: the device asks for what changed since its last version | Little data; works on weak links | The server tracks versions per device; a device that missed too much falls back to a full refresh |

Either way, sign each change set (or each value) on the server and check it on the device before it is used. PQC Agility's stored values carry a `row_version` and a signature, which fit the changes-only approach.

**From devices to servers:**

| Approach | Pros | Cons |
| :--- | :--- | :--- |
| Store and forward: the device keeps changes and sends them when connected | Nothing is lost while offline | The server must recognize records sent twice |
| Only changed records, each with an id and a per-device sequence number | Little data; duplicates are found by id or sequence | The device must keep its counter safe across restarts |

Devices that only report data are a good fit for Mode B: they encrypt with the server's public key and cannot read what other devices sent.

:::caution[Offline devices and message freshness]
PQC Agility's [messages](/docs/guides/messages/) refuse an envelope older than the channel's time window (for example five minutes). A device that sends after days offline is refused, and device clocks are not always reliable. Until a store-and-forward mode exists (planned: freshness by a per-device sequence, without a time window), send protected values inside your own synchronization format, and refuse duplicates by record id.
:::

## Mandates

| Who | What it says | Source |
| :--- | :--- | :--- |
| CERT-In, India | Addressed to organizations, "particularly those operating Critical Information Infrastructure"; asks for an inventory, time-bound migration and to "ensure cryptographic agility across applications, hardware, firmware, network devices and security solutions". Operational technology and systems that cannot be upgraded come in the last of four phases | [Advisory CIAD-2026-0063](https://www.cert-in.org.in/s2cMainServlet?pageid=PUBVLNOTES02&VLCODE=CIAD-2026-0063) (4 December 2026) |
| European Union, NIS2 | Among the cybersecurity risk-management measures of essential and important entities: "policies and procedures regarding the use of cryptography and, where appropriate, encryption" (Article 21(2)(h)) | [Directive (EU) 2022/2555](https://eur-lex.europa.eu/eli/dir/2022/2555/oj/eng) |
| CISA, NSA and NIST, United States | A quantum-readiness roadmap, a cryptographic inventory, and engaging technology vendors, aimed "especially" at organizations "that support critical infrastructure" | [Quantum-Readiness: Migration to Post-Quantum Cryptography](https://www.cisa.gov/resources-tools/resources/quantum-readiness-migration-post-quantum-cryptography) (August 2023) |

For dates, see [deadlines](../../why-pqc/deadlines/). For personal data, such as customer and meter data, see [privacy and data protection](../privacy/).
