"""Seal a file as a stream, open it again, and see a changed byte refused. Needs no database."""
import base64
import io
import secrets
import uuid

from pqc_agility import Core, PqcaError


def new_id() -> str:
    return str(uuid.uuid7())  # Python 3.14 or later


def b64(data: bytes) -> str:
    return base64.b64encode(data).decode()


with Core({"config_version": 1, "profile": "development"}) as core:
    # Your application gets these from its own secrets store. Here they are made up on the spot.
    binding = {"org_id": new_id(), "key_label": "documents", "key_version": 1}
    signing_key, public_key = core.generate_key("ML-DSA-65")
    keys = core.import_field_keys(
        {"binding": binding, "status": "active", "cipher": "AES-256-CTR",
         "mode": "symmetric", "key_b64": b64(secrets.token_bytes(32))},
        {"binding": binding, "status": "active", "algorithm": "ML-DSA-65",
         "public_key_b64": b64(public_key), "secret_b64": b64(signing_key)},
    )

    document = b"Contract, page 1. " * 5000
    sealed, opened = io.BytesIO(), io.BytesIO()
    core.seal_file(keys, new_id(), io.BytesIO(document), sealed)
    core.open_file(keys, sealed, opened)
    print(opened.getvalue() == document)  # True

    changed = bytearray(sealed.getvalue())
    changed[200] ^= 1
    try:
        core.open_file(keys, io.BytesIO(bytes(changed)), io.BytesIO())
    except PqcaError:
        print("refused")
