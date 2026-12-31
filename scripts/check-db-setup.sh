#!/usr/bin/env bash
# Runs the Configuration page's "Prepare the database" steps for PostgreSQL, as written there,
# against a fresh server: the test certificate authority and the server over TLS, the schema and the
# policy pack from the pinned spec submodule, one login user per part, and the grants. Then each
# user signs in over verified TLS and uses its rights. Needs docker (RUNTIME=nerdctl for nerdctl)
# and, on the host, psql and createdb; with no psql on the host they run inside the server's
# container (still over TLS, against the same certificate).
# Usage: bash scripts/check-db-setup.sh
set -euo pipefail
cd "$(dirname "$0")/.."
export MSYS_NO_PATHCONV=1
rt=${RUNTIME:-docker} name=pqca-pg page=src/content/docs/docs/configuration.md
[ -f "$page" ] || page=${page}x
work=$(mktemp -d)
trap '"$rt" rm -f $name >/dev/null 2>&1 || true; rm -rf "$work"' EXIT
"$rt" rm -f $name >/dev/null 2>&1 || true

# The page's blocks, in order, from "## Prepare the database" to the MySQL paragraph.
nwork=$work; command -v cygpath >/dev/null && nwork=$(cygpath -m "$work") # node on Windows
node - "$page" "$nwork" <<'JS'
const fs = require("node:fs");
const [page, work] = process.argv.slice(2);
const text = fs.readFileSync(page, "utf8");
const start = text.indexOf("## Prepare the database"), end = text.indexOf("**On MySQL and MariaDB**", start);
if (start < 0 || end < 0) throw new Error("the Prepare the database section was not found");
const blocks = [...text.slice(start, end).matchAll(/^( *)```(bash|sql)\n([\s\S]*?)^\1```$/gm)]
  .map(([, indent, lang, body]) => ({ lang, body: body.replace(new RegExp(`^${indent}`, "gm"), "") }));
const want = ["bash", "bash", "bash", "sql", "sql", "sql"];
if (blocks.map((b) => b.lang).join() !== want.join()) throw new Error(`blocks changed: ${blocks.map((b) => b.lang)}`);
blocks.forEach((b, i) => fs.writeFileSync(`${work}/${i}.${b.lang}`, b.body));
JS

# 0: the test certificate authority, the server certificate, and the server over TLS.
sed -e "s/^docker run /$rt run /" -e "s/--name pqca-pg/--name $name/" -e "s| postgres:19 | ${PG_IMAGE:-postgres:19} |" \
  -e 's|"$PWD/tls:/tls:ro"|"$(pwd -W 2>/dev/null \|\| pwd)/tls:/tls:ro"|' \
  "$work/0.bash" > "$work/0.run"
(cd "$work" && bash -e 0.run >/dev/null)
ca=$work/tls/ca.crt
export PGHOST=localhost PGUSER=postgres PGPASSWORD=change-me PGSSLMODE=verify-full PGSSLROOTCERT=$ca
if ! command -v psql >/dev/null; then
  # psql and createdb inside the server's container; -f files go in on standard input.
  in_server() { local tool=$1 args=() input=/dev/null; shift
    while [ $# -gt 0 ]; do if [ "$1" = -f ]; then input=$2; shift 2; else args+=("$1"); shift; fi; done
    "$rt" exec -i -e PGHOST=$PGHOST -e PGUSER=$PGUSER -e PGPASSWORD=$PGPASSWORD -e PGSSLMODE=$PGSSLMODE \
      -e PGSSLROOTCERT=/tls/ca.crt $name "$tool" "${args[@]}" < "$input"; }
  psql() { in_server psql "$@"; }
  createdb() { in_server createdb "$@"; }
fi
for _ in $(seq 1 60); do psql -d postgres -qAtc "SELECT 1" >/dev/null 2>&1 && break; sleep 1; done
[ "$(psql -d postgres -qAtc "SELECT ssl FROM pg_stat_ssl WHERE pid = pg_backend_pid()")" = t ] ||
  { echo "the server does not answer over TLS"; exit 1; }

# 1 and 2: the files at the pinned commit (the submodule), loaded in the page's order.
grep -q "^createdb pqca$" "$work/1.bash" || { echo "step 1 no longer creates the database pqca"; exit 1; }
cd spec
createdb pqca
. "$work/2.bash" >/dev/null

# 3 and 4: the users and grants, with the application's table from the storage guide.
sed "s/PASSWORD '...'/PASSWORD 'docs-test-only'/" "$work/3.sql" > "$work/3.run"
psql -v ON_ERROR_STOP=1 -q -d pqca -f "$work/3.run"
printf '%s\n' "CREATE SCHEMA app;" "CREATE TABLE app.customers (customer_id uuid PRIMARY KEY, phone text);" > "$work/app.sql"
psql -v ON_ERROR_STOP=1 -q -d pqca -f "$work/app.sql"
psql -v ON_ERROR_STOP=1 -q -d pqca -f "$work/4.sql"
psql -v ON_ERROR_STOP=1 -q -d pqca -f "$work/5.sql"

# Each user signs in over verified TLS and uses its rights.
as() { PGUSER=$1 PGPASSWORD=docs-test-only psql -v ON_ERROR_STOP=1 -qAt -d pqca -c "$2"; }
as app_runtime "INSERT INTO app.customers VALUES ('0190f1a2-0000-7000-8000-000000000001', 'x'); SELECT count(*) FROM security_keys.field_crypto_policies; SELECT count(*) FROM security_keys_dev.dev_secret_store" >/dev/null
as app_keys "DELETE FROM security_keys.field_crypto_policies WHERE false; SELECT count(*) FROM security_keys_dev.dev_secret_store" >/dev/null
as app_policy "SELECT count(*) FROM security_keys.crypto_policy_data_packs" >/dev/null
as app_erasure "SELECT count(*) FROM security_keys.data_subject_erasure_events" >/dev/null
if as app_runtime "DELETE FROM security_keys.field_crypto_policies WHERE false" >/dev/null 2>&1; then
  echo "app_runtime could delete field policies"; exit 1
fi
echo "database setup on the Configuration page: ok (TLS, schema, pack, 4 users, grants)"
