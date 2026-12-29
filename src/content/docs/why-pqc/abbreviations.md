---
title: Abbreviations
description: What the abbreviations in post-quantum cryptography stand for, each in one plain line.
sidebar: { label: Abbreviations }
---

What the letters stand for, with one plain line each. For how this site uses terms such as *post-quantum hybrid* or *key encapsulation*, see [Terms we use](/docs/concepts/#terms-we-use).

## The basics

* **PQC**: post-quantum cryptography. Cryptography that a quantum computer cannot break, running on today's computers and networks.
* **HNDL**: harvest now, decrypt later. Recording encrypted data today, to decrypt it once a quantum computer exists. [Why it matters](../#harvest-now-decrypt-later)
* **QKD**: quantum key distribution. Agreeing a secret key over special optical links, using the physics of light. It is not PQC. [Why not QKD instead](../../stay-protected/long-term-options/#why-not-quantum-key-distribution-instead)
* **KEM**: key encapsulation mechanism. A way to create a shared secret key for the holder of a public key; the post-quantum replacement for key exchange.
* **Shor's algorithm**: a quantum algorithm that would break RSA and elliptic-curve cryptography.
* **Grover's algorithm**: a quantum algorithm that speeds up guessing a key; 256-bit symmetric keys stay strong.

## Standards and their numbers

* **FIPS**: Federal Information Processing Standards. Official US government standards, published by NIST. FIPS 203, 204 and 205 define the first post-quantum algorithms.
* **FIPS 140-3**: a different kind of standard: the testing that certifies a product, such as a library or a hardware module, that implements the algorithms. FIPS 203 defines the algorithm; FIPS 140-3 checks a product that runs it.
* **SP**: Special Publication, a NIST guidance series. [SP 800-208](https://csrc.nist.gov/pubs/sp/800/208/final) covers LMS and XMSS.
* **IR**: Interagency or Internal Report, a NIST series. [NIST IR 8547](https://csrc.nist.gov/pubs/ir/8547/final) sets the transition dates.
* **CNSA 2.0**: Commercial National Security Algorithm Suite 2.0. NSA's algorithms for US national security systems.

## Post-quantum algorithms

* **ML-KEM**: Module-Lattice-Based Key-Encapsulation Mechanism ([FIPS 203](https://csrc.nist.gov/pubs/fips/203/final)). Creates a shared secret key. ML-KEM-768 is the common size; ML-KEM-1024 is larger and stronger.
* **ML-DSA**: Module-Lattice-Based Digital Signature Algorithm ([FIPS 204](https://csrc.nist.gov/pubs/fips/204/final)). Signs and verifies. ML-DSA-65 is the common size; ML-DSA-87 is larger.
* **SLH-DSA**: Stateless Hash-Based Digital Signature Algorithm ([FIPS 205](https://csrc.nist.gov/pubs/fips/205/final)). Signatures built only on hash functions: larger and slower, a conservative choice.
* **FN-DSA**: FFT (fast Fourier transform) over NTRU-Lattice-Based Digital Signature Algorithm, based on Falcon. Smaller signatures. Planned as FIPS 206, not yet final.
* **HQC**: Hamming Quasi-Cyclic. A second key encapsulation, built on different mathematics from ML-KEM, selected by NIST in March 2025.
* **LMS** (Leighton-Micali Signatures) and **XMSS** (eXtended Merkle Signature Scheme): hash-based signatures that must keep track of which one-time keys were used ("stateful"). Suited to firmware and code signing.
* **SIKE** (Supersingular Isogeny Key Encapsulation) and **Rainbow** (a signature scheme): candidates in NIST's competition, both broken in 2022 on ordinary computers.

## Today's algorithms

* **RSA**: Rivest-Shamir-Adleman, after its inventors. Public-key encryption and signatures; a quantum computer would break it.
* **ECDH** (Elliptic Curve Diffie-Hellman, key exchange) and **ECDSA** (Elliptic Curve Digital Signature Algorithm): a quantum computer would break both.
* **X25519** and **Ed25519**: key exchange and signatures on the elliptic curve Curve25519.
* **P-256** and **P-384**: elliptic curves standardised by NIST, also called secp256r1 and secp384r1.
* **AES-256**: Advanced Encryption Standard with a 256-bit key. Stays strong.
* **SHA-256**, **SHA-512**: Secure Hash Algorithms of the SHA-2 family. Stay strong.
* **HMAC**: Hash-based Message Authentication Code. Shows, with a secret key, that data was not changed.

## Connections and certificates

* **TLS**: Transport Layer Security. Protects HTTPS and most other connections.
* **X25519MLKEM768**: a [post-quantum hybrid](/docs/concepts/#terms-we-use) key exchange for TLS: X25519 and ML-KEM-768 together, so an attacker must break both.
* **SecP384r1MLKEM1024**: a stronger post-quantum hybrid: the P-384 curve with ML-KEM-1024.
* **PKI**: Public Key Infrastructure. The certificates and the authorities that issue them.
* **CA**: Certificate Authority. Issues certificates.
* **MTC**: Merkle Tree Certificates. A new form of web certificate that keeps post-quantum handshakes small. [Certificates](../../protect-now/#do-you-need-a-new-certificate)
* **CDN**: Content Delivery Network. **API**: Application Programming Interface. **SDK**: Software Development Kit.
* **OpenPGP**: an open standard for encrypting and signing files and email, based on PGP (Pretty Good Privacy). **age**: a simple file-encryption tool.

## Inventory

* **CBOM**: Cryptography Bill of Materials. A list of the algorithms, keys, certificates, protocols and libraries in use, and where each is used. [Make an inventory](../../protect-now/inventory/)
* **SBOM**: Software Bill of Materials. A list of software components.
* **QBOM**: quantum bill of materials, a term in CERT-In's guidelines for quantum-related components.
* **CycloneDX**: an open standard format for bills of materials, from OWASP (Open Worldwide Application Security Project).

## Security practice

* **KMS**: Key Management Service. **HSM**: Hardware Security Module, a device that keeps keys.
* **CI**: continuous integration, the automatic build and test pipeline.
* **SAST**: Static Application Security Testing, which reads the code. **DAST**: Dynamic Application Security Testing, which tests the running application. **SCA**: Software Composition Analysis, which checks the libraries used.
* **OTP**: one-time password. **PIN**: personal identification number.

## Who's who

* **NIST**: National Institute of Standards and Technology, United States.
* **NSA**: National Security Agency, United States.
* **OMB**: Office of Management and Budget, United States. M-26-15 is one of its memos.
* **IETF**: Internet Engineering Task Force. Writes internet protocols such as TLS.
* **ETSI**: European Telecommunications Standards Institute.
* **ISO/IEC**: International Organization for Standardization and International Electrotechnical Commission, working together.
* **NCSC**: National Cyber Security Centre, United Kingdom.
* **BSI**: Germany's Federal Office for Information Security. **ANSSI**: France's National Cybersecurity Agency.
* **CCCS**: Canadian Centre for Cyber Security.
* **ASD**: Australian Signals Directorate. Its **ISM** is the Information Security Manual.
* **CSA**: Cyber Security Agency of Singapore. **MAS**: Monetary Authority of Singapore.
* **CERT-In**: Indian Computer Emergency Response Team.
* **DST**: Department of Science and Technology, India.
* **RBI**: Reserve Bank of India. **Q-SAFE**: from its committee report on a "Quantum Secure and Adaptive Financial Ecosystem".

## Software named on this site

* **AWS-LC**: Amazon Web Services' open-source cryptography library. **OpenSSL**: a widely used open-source cryptography library. **RustCrypto**: open-source cryptography written in Rust.
* **OpenBao**: an open-source server for keys and secrets. **PostgreSQL**, **MySQL** and **MariaDB**: open-source databases.

Missing an abbreviation? [Tell us](../../contact/).
