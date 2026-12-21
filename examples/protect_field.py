"""Protect a database field, read it back, search it, and see tampering refused."""
import uuid

from pqc_agility import Actor, Engine, PqcaError, Provisioning


def new_id() -> str:
    return str(uuid.uuid7())  # Python 3.14 or later; earlier versions need a UUIDv7 package


def config(env_prefix: str) -> dict:
    return {
        "config_version": 1,
        "profile": "development",
        "service_name": "crm",
        "crypto": {"backend": "auto", "core_providers": ["aws-lc", "rustcrypto"]},
        "io": "rust",
        "database": {"kind": "postgresql", "env_prefix": env_prefix},
        "secrets": {"kind": "dev_database", "schema": "security_keys_dev"},
    }


actor = Actor(actor_id=new_id(), correlation_id=new_id(), request_ref="SETUP-1")
org = new_id()

# Once, by whoever manages policy and keys: the rules, a key, and what protects the column.
with Provisioning(config("POLICY_DB")) as policy:
    policy.assign_profile("NIST_FIPS", "2026-01-01", actor, org_id=org)
with Provisioning(config("KEYS_DB")) as keys:
    keys.add_key_version("customer-data", actor, org_id=org, ds_algorithm="ML-DSA-65",
                         blind_index_algorithm="HMAC-SHA512")
    keys.upsert_field_policy(
        actor, service_name="crm", table_name="customers", column_name="email",
        classification="sensitive_searchable", key_label="customer-data",
        blind_index_mode="standalone", normalization_rule="nfc_trim_lower",
    )

# In the application: no algorithm is named here, so changing it needs no change to this code.
with Engine(config("APP_DB")) as engine:
    row = new_id()
    stored = engine.protect_field("customers", "email", [row], b"alice@example.com", org_id=org)
    print(engine.open_field("customers", "email", [row], stored))  # b'alice@example.com'

    # Search without decrypting: compare these values with the stored blind index.
    query = engine.blind_index_query("customers", "email", "Alice@Example.com", org_id=org)
    print(stored["blind_index"] in query)  # True

    # The value belongs to its row: moved to another row, it is refused.
    try:
        engine.open_field("customers", "email", [new_id()], stored)
    except PqcaError:
        print("refused")
