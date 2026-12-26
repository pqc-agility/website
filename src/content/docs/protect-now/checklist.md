---
title: Protect Now, the checklist
description: The Protect Now steps on one page, each with a link to the details. Where do you stand in five minutes?
sidebar: { label: Checklist }
---

One line per step. Tick what is done; follow the link for what is not. The details are on [Protect Now](../); the names, settings and commands on the [cheat sheet](../cheat-sheet/).

## Connections

- [ ] **TLS 1.3 with `X25519MLKEM768` on your public servers**, as the default. No new certificate needed. [Configure your server](../#1-configure-your-server)
- [ ] **Strict mode** (post-quantum hybrid only) between your own services, to databases, and with partners who agree. [Choose how strict to be](../#2-choose-how-strict-to-be)
- [ ] **Every TLS 1.2 client is a named exception** with an owner, its own address, and a review every 90 days. [If you must allow TLS 1.2](../#if-you-must-allow-tls-12)
- [ ] **Clients updated:** mobile apps, SDKs, database drivers, monitoring agents, scheduled jobs, partners. [Update the clients](../#3-update-the-clients)
- [ ] **Every hop covered:** visitor to CDN, load balancer to application, application to database, cache and broker, service to service, partners, backups and administration. [Cover every hop](../#4-cover-every-hop)
- [ ] **Cloud services set on both sides** of each load balancer, CDN and API gateway. [Cloud services](../cloud/)
- [ ] **Logs show the key exchange group**, and what is not `X25519MLKEM768` is being worked through. [Measure what is left](../#5-measure-what-is-left)

## Certificates

- [ ] **No public certificate issued through a P-256 authority** past 15 March 2027 (Chrome). [Do you need a new certificate?](../#do-you-need-a-new-certificate)
- [ ] **Certificate renewal is automated** and its software up to date, so post-quantum certificates will be a routine renewal.

## Inventory

- [ ] **Public endpoints listed** and checked, with an owner each. [Start small](../inventory/#start-small)
- [ ] **The most sensitive application scanned** for cryptography, and the scanner tested first. [Inventory (CBOM)](../inventory/)
- [ ] **What scanners cannot know is recorded:** owner, how long the data must stay secret, who can change it. [What to record](../inventory/#what-to-record)

## Files and messages

- [ ] **Files sent outside are encrypted** to the recipient's post-quantum key (age, or OpenPGP with RFC 9980 keys), and signed where the sender matters. [Files you send to other people](../#files-you-send-to-other-people)

## Then

These steps protect data while it travels, not where it is stored. That is the next checklist: [Stay Protected](../../stay-protected/checklist/).
