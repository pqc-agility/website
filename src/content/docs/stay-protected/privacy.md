---
title: Privacy and data protection
description: How privacy laws relate to post-quantum protection, by region, and where PQC Agility helps.
---

Privacy laws apply in every industry. They rarely name algorithms. They ask for security that fits the risk, and they treat encryption as one of the main ways to meet that duty.

That matters for post-quantum planning in two ways:

* **Personal data often stays sensitive for decades.** Identity numbers, health records and financial histories outlive the encryption that protects them today. Data recorded now and decrypted later still exposes the same people.
* **Encryption only counts while it holds.** Where a law relieves you of a duty because data was encrypted, that relief depends on the encryption still being sound and the keys still being safe.

## By region

| Region | What the law asks | Relevant to post-quantum planning |
| :--- | :--- | :--- |
| European Union and United Kingdom, GDPR and UK GDPR | Security appropriate to the risk, "taking into account the state of the art". Encryption is named as an example measure ([Article 32](https://eur-lex.europa.eu/eli/reg/2016/679/oj)) | "State of the art" moves. As post-quantum methods become standard, older methods may stop meeting that test for long-lived data |
| | Individuals need not be told of a breach when the data was made unintelligible, for example by encryption ([Article 34(3)(a)](https://eur-lex.europa.eu/eli/reg/2016/679/oj)) | Applies only while the encryption and its keys remain safe. Notifying the supervisory authority under [Article 33](https://eur-lex.europa.eu/eli/reg/2016/679/oj) is a separate duty |
| | Erasure on request ([Article 17](https://eur-lex.europa.eu/eli/reg/2016/679/oj)) | A separate key per person lets you make that person's data unreadable everywhere, including in backups |
| India, DPDP Act 2023 and DPDP Rules 2025 | Reasonable security safeguards, "at the minimum", including "encryption, obfuscation, masking or the use of virtual tokens" ([Rule 6(1)(a)](https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf)), in force from 13 May 2027 | Data security measures are a stated minimum, and encryption is the first example given. CERT-In's [advisory CIAD-2026-0063](https://www.cert-in.org.in/s2cMainServlet?pageid=PUBVLNOTES02&VLCODE=CIAD-2026-0063) puts systems handling personal data with long retention in its first, immediate phase |
| | Breaches are reported to each affected person and to the Data Protection Board ([Rule 7](https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf)) | Rule 7 has no exception for encrypted data. Encryption reduces the harm, not the duty to report |
| | Erasure when consent is withdrawn or the purpose is served ([Act, section 8(7)](https://www.meity.gov.in/static/uploads/2024/06/2bf1f0e9f04e6fb4f8fef35e82c42aa5.pdf)) | Destroying a person's key makes their data unreadable, as above |
| California, CCPA | "Reasonable security procedures and practices appropriate to the nature of the personal information" ([section 1798.100(e)](https://cppa.ca.gov/regulations/pdf/ccpa_statute.pdf)) | What is reasonable for data that stays sensitive for decades changes as post-quantum methods become standard |
| | Consumers may sue when their "nonencrypted and nonredacted" personal information is stolen or disclosed because reasonable security was missing ([section 1798.150](https://cppa.ca.gov/regulations/pdf/ccpa_statute.pdf)) | Encryption is what keeps data outside this right of action |
| | Annual cybersecurity audits for larger businesses, which assess "encryption of personal information, at rest and in transit". First reports due by 1 April 2028, 2029 or 2030, depending on revenue ([CPPA regulations](https://cppa.ca.gov/regulations/ccpa_updates.html), sections 7121 and 7123) | An audit asks what protects the data. A record of the algorithms and key versions in use answers it |
| Australia, Privacy Act 1988 | Reasonable steps to protect personal information, which "include technical and organisational measures" ([APP 11.3](https://www.legislation.gov.au/C2004A03712/latest/text)) | Encryption is the usual technical measure |
| | Whether a breach is likely to cause serious harm, and so must be notified, depends among other things on whether security measures protect the information and "the likelihood that any of those security measures could be overcome" ([section 26WG](https://www.legislation.gov.au/C2004A03712/latest/text)) | Encryption that could be broken in the data's lifetime is weaker protection under this test |

Other regions have similar rules, including breach-notification exceptions for encrypted data in many US states and in Singapore. Check the law that applies to you; this page covers only the texts we have read.

## Where PQC Agility helps

| Need | What PQC Agility provides | What stays with you |
| :--- | :--- | :--- |
| Personal data unreadable where it is stored | Encrypted and signed fields and files, with search through blind indexes | Deciding which data is personal and sensitive |
| Keeping encryption "state of the art" | Policy profiles, so a change of algorithm is a configuration change, with controlled key rotation | Deciding when to change, and why |
| Erasure | [A separate key per person](/docs/guides/erasure/); destroying it makes their data unreadable | Retention rules, lawful basis, handling requests |
| Showing what protects the data | A record of the algorithms and key versions behind each stored value | Your records of processing and impact assessments |

No library makes an organization compliant with a privacy law. It can provide the technical measures; the legal assessment, notices and responsibility stay with you.
