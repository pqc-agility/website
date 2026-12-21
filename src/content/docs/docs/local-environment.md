---
title: Local environment
description: PostgreSQL 19 and OpenBao over TLS on your own computer, for trying the examples.
---

The specification repository includes a small setup for a local Kubernetes cluster such as Rancher Desktop. It is for development only and uses public test passwords.

You need `kubectl`, `openssl`, Python 3 and Bash. On Windows, Git Bash works.

```bash
git clone https://github.com/pqc-agility/spec.git
cd spec
bash deploy/local-kubernetes/pqca-dev.sh up
```

This creates PostgreSQL 19 and OpenBao with TLS, loads the schema and policies, and unseals OpenBao. Run `up` again after each restart of the cluster.

To run a command with the connection settings in its environment:

```bash
bash deploy/local-kubernetes/pqca-dev.sh run <command>
```

The services are reachable on `127.0.0.1` only, and only while that command runs. The unseal key and passwords are kept in `~/.pqca-dev`. Do not delete `openbao-init.json` there: without it, the OpenBao data cannot be opened.

If your cluster has another name than `rancher-desktop`, set `PQCA_DEV_CONTEXT` first.
