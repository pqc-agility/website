#!/usr/bin/env bash
# Runs every example. Usage, with the local environment of the spec repository running:
#   PQCA_LIBRARY=... PYTHONPATH=.../pqc-agility-python/src \
#     bash spec/deploy/local-kubernetes/pqca-dev.sh run bash examples/run.sh
set -euo pipefail
PY=${PYTHON:-python3}
role() { # prefix, user, password: the public development users of the local environment
  export "$1_HOST=$PQCA_TEST_PG_HOST" "$1_PORT=$PQCA_TEST_PG_PORT" "$1_DATABASE=pqca" "$1_USER=$2" "$1_PASSWORD=$3" \
    "$1_CA_FILE=$PQCA_TEST_PG_CA_FILE" "$1_APP_SCHEMA=app_service_example" "$1_ACTOR_ID=019b0000-0000-7000-8000-000000000001"
}
role POLICY_DB pqca_pol pol-test-only
role KEYS_DB pqca_prov prov-test-only
role APP_DB pqca_rt rt-test-only
for f in "$(dirname "$0")"/*.py; do echo "== $(basename "$f")"; "$PY" "$f"; done
