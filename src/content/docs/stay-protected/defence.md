---
title: Defence
description: Post-quantum planning where national algorithm suites apply.
---

Defence systems usually follow a national algorithm suite. **That suite decides, not this site.** The points below are for planning conversations.

## Know which rules apply

| Authority | Published position |
| :--- | :--- |
| NSA, CNSA 2.0 (US national security systems) | ML-KEM-1024 and ML-DSA-87. Hybrids are not required, and are not to be used on mission systems except where NSA recommends them. Exclusive use by 2033 for most categories, earlier for some. [Source](https://media.defense.gov/2022/Sep/07/2003071836/-1/-1/0/CSI_CNSA_2.0_FAQ_.PDF) |
| BSI (Germany), TR-02102-1, version 2026-01 | Recommends post-quantum key agreement only as a [post-quantum hybrid](/docs/concepts/#terms-we-use), combined with a classical method. [Source](https://www.bsi.bund.de/EN/Themen/Unternehmen-und-Organisationen/Standards-und-Zertifizierung/Technische-Richtlinien/TR-nach-Thema-sortiert/tr02102/tr02102_node.html) |
| ANSSI (France), position paper of December 2023 | Strongly emphasizes hybrids in the short and medium term. Optional for hash-based signatures such as SLH-DSA. [Source](https://messervices.cyber.gouv.fr/documents-guides/follow_up_position_paper_on_post_quantum_cryptography.pdf) |

Positions change. Read the current document before you decide. On 2 December 2026, NSA told owners of US national security systems to "immediately accelerate" the transition, as [summarized by FS-ISAC](https://www.fsisac.com/knowledge/pqc/preparing-the-enterprise-for-post-quantum-cryptography).

`X25519MLKEM768`, the default in [Protect Now](../../protect-now/), uses ML-KEM-768. **It does not meet CNSA 2.0**, which specifies ML-KEM-1024. It suits business systems and suppliers outside that scope.

## TLS for CNSA 2.0

NSA's profile for TLS 1.3, [draft-becker-cnsa2-tls-profile](https://datatracker.ietf.org/doc/draft-becker-cnsa2-tls-profile/) (sent to the RFC Editor in December 2026, not yet an RFC), asks for:

* TLS 1.3 only, with the cipher suite `TLS_AES_256_GCM_SHA384` and nothing else.
* The key exchange `MLKEM1024` (ML-KEM-1024 on its own). The server must not accept anything else, so hybrids such as `X25519MLKEM768` and `SecP384r1MLKEM1024` are refused.
* Certificates signed with ML-DSA-87, all the way up the chain. Public certificate authorities do not issue them, so this needs your own certificate authority.

Browsers cannot connect to such a server, so it is for systems where you control both sides.

```nginx title="nginx.conf"
ssl_protocols TLSv1.3;
ssl_ecdh_curve MLKEM1024;
ssl_conf_command Ciphersuites TLS_AES_256_GCM_SHA384;
ssl_certificate     /etc/ssl/server-mldsa87.crt;
ssl_certificate_key /etc/ssl/server-mldsa87.key;
```

```ini title="haproxy.cfg"
global
    ssl-default-bind-options ssl-min-ver TLSv1.3
    ssl-default-bind-ciphersuites TLS_AES_256_GCM_SHA384
    ssl-default-bind-curves MLKEM1024
    ssl-default-server-options ssl-min-ver TLSv1.3
    ssl-default-server-ciphersuites TLS_AES_256_GCM_SHA384
    ssl-default-server-curves MLKEM1024
```

```bash title="Check"
openssl s_client -connect server.example:443 -groups MLKEM1024 -CAfile ca.crt </dev/null 2>&1 \
  | grep -E "Negotiated TLS1.3 group|Peer signature type|Cipher is"
# Peer signature type: mldsa87
# Negotiated TLS1.3 group: MLKEM1024
# New, TLSv1.3, Cipher is TLS_AES_256_GCM_SHA384
```

Tested on 30 December 2026 with nginx 1.31.11 and HAProxy 3.5.1, both on OpenSSL 3.5.10, with an ML-DSA-87 certificate from a test authority: `MLKEM1024` negotiated and the certificate verified; clients offering only `SecP384r1MLKEM1024`, only `X25519MLKEM768`, or only AES-128 were refused. Through HAProxy, the connection to a server that accepts only `MLKEM1024` worked, and failed when the server lines named another group.

This is the protocol part only. Approval for national security systems also depends on validated modules and on the rest of NSA's requirements.

## Where PQC Agility stands

* It supports ML-KEM-1024 and ML-DSA-87. A ready-made CNSA 2.0 policy profile is planned and does not exist yet.
* It can require validated cryptographic modules and refuse to start without them.
* It is a beta without an independent review or any national approval. It is not suitable for classified information.
