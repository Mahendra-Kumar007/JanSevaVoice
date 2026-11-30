"""
Backend test suite for JanSeva Voice (pytest).

Uses ONE shared in-memory SQLite database (StaticPool) so every connection sees
the same tables; this is what previously made 14 tests fail with
"no such table". No file side effects.
"""
import base64
import hashlib
import hmac
import json
import time

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base, get_db
from app.main import app
from app.models import DemoOfficer
from app import auth

test_engine = create_engine(
    "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db

VALID_COMPLAINT = {
    "citizen_name": "Test Citizen",
    "title": "Broken Road",
    "department": "Roads & Infrastructure",
    "category": "Roads",
    "description": "There is a large pothole near the main market entrance.",
    "location": "Ward 5, Market Road",
}


@pytest.fixture(autouse=True)
def reset_db():
    Base.metadata.create_all(bind=test_engine)
    db = TestingSessionLocal()
    for oid, name in (("off-a", "Officer A (Demo)"), ("off-b", "Officer B (Demo)")):
        db.add(DemoOfficer(id=oid, name=name, designation="Engineer (Demo)",
                           department="Roads & Infrastructure", is_demo=True, verified=False))
    db.commit()
    db.close()
    yield
    Base.metadata.drop_all(bind=test_engine)


@pytest.fixture
def client():
    return TestClient(app)


def _token(client, role):
    r = client.post("/auth/demo-login", json={"role": role, "name": f"Test {role}"})
    assert r.status_code == 200
    return r.json()["access_token"]


@pytest.fixture
def officer_token(client):
    return _token(client, "officer")


@pytest.fixture
def citizen_token(client):
    return _token(client, "citizen")


def hdr(token):
    return {"Authorization": f"Bearer {token}"}


def new_draft(client):
    r = client.post("/complaints", json=VALID_COMPLAINT)
    assert r.status_code == 201
    return r.json()["reference_id"]


def new_submitted(client):
    ref = new_draft(client)
    assert client.post(f"/complaints/{ref}/submit").status_code == 200
    return ref


# ── health & auth ──────────────────────────────────────────────────────────────

def test_health(client):
    r = client.get("/health")
    assert r.status_code == 200 and r.json()["status"] == "healthy"


def test_demo_login_roles(client):
    assert client.post("/auth/demo-login", json={"role": "officer", "name": "Test Officer"}).json()["role"] == "officer"
    assert client.post("/auth/demo-login", json={"role": "citizen", "name": "Test Citizen"}).json()["role"] == "citizen"


def test_demo_login_invalid_role(client):
    assert client.post("/auth/demo-login", json={"role": "admin", "name": "Test Admin"}).status_code == 400


# ── complaint creation: drafts never start an official timer ──────────────────

def test_create_stores_a_draft_without_submission_time(client):
    r = client.post("/complaints", json=VALID_COMPLAINT)
    assert r.status_code == 201
    data = r.json()
    assert data["reference_id"].startswith("JSV-")
    assert data["status"] == "Draft"
    assert data["submitted_at"] is None
    assert data["title"] == "Broken Road"
    assert data["timeline_events"][0]["stage"] == "Draft"
    assert data["audit_log"][0]["to_status"] == "Draft"


def test_submit_moves_draft_to_submitted_and_sets_time(client):
    ref = new_draft(client)
    r = client.post(f"/complaints/{ref}/submit")
    assert r.status_code == 200
    assert r.json()["status"] == "Submitted"
    assert r.json()["submitted_at"] is not None
    assert any(e["action"] == "SUBMIT_COMPLAINT" for e in r.json()["audit_log"])


def test_cannot_submit_twice(client):
    ref = new_submitted(client)
    assert client.post(f"/complaints/{ref}/submit").status_code == 409


def test_get_and_list(client):
    ref = new_draft(client)
    new_draft(client)
    assert client.get(f"/complaints/{ref}").json()["reference_id"] == ref
    assert len(client.get("/complaints").json()) == 2


def test_get_not_found(client):
    assert client.get("/complaints/JSV-NOTREAL-999").status_code == 404


def test_422_on_invalid_category(client):
    assert client.post("/complaints", json={**VALID_COMPLAINT, "category": "INVALID"}).status_code == 422


def test_422_on_short_description(client):
    assert client.post("/complaints", json={**VALID_COMPLAINT, "description": "hi"}).status_code == 422


# ── officer-only actions are enforced on the SERVER ───────────────────────────

def test_citizen_gets_403_on_status_update(client, citizen_token):
    ref = new_submitted(client)
    r = client.patch(f"/complaints/{ref}/status", json={"status": "Under Review"}, headers=hdr(citizen_token))
    assert r.status_code == 403


def test_no_token_gets_403(client):
    ref = new_submitted(client)
    assert client.patch(f"/complaints/{ref}/status", json={"status": "Under Review"}).status_code == 403


def test_citizen_gets_403_on_reassign(client, citizen_token):
    ref = new_submitted(client)
    r = client.post(f"/complaints/{ref}/reassign", json={"officer_id": "off-a", "reason": "Test"}, headers=hdr(citizen_token))
    assert r.status_code == 403


def test_forged_unsigned_token_is_rejected(client):
    """A token claiming role=officer but signed with the wrong key must not work."""
    ref = new_submitted(client)
    b64 = lambda b: base64.urlsafe_b64encode(b).rstrip(b"=").decode()
    header = b64(b'{"alg":"HS256","typ":"JWT"}')
    body = b64(json.dumps({"sub": "x", "role": "officer", "name": "x", "exp": int(time.time()) + 3600}).encode())
    sig = b64(hmac.new(b"wrong-key", f"{header}.{body}".encode(), hashlib.sha256).digest())
    forged = f"{header}.{body}.{sig}"
    r = client.patch(f"/complaints/{ref}/status", json={"status": "Under Review"}, headers=hdr(forged))
    assert r.status_code == 403


def test_expired_token_is_rejected(client):
    ref = new_submitted(client)
    from datetime import timedelta
    expired = auth.create_access_token({"sub": "x", "role": "officer", "name": "x"}, timedelta(minutes=-5))
    r = client.patch(f"/complaints/{ref}/status", json={"status": "Under Review"}, headers=hdr(expired))
    assert r.status_code == 403


# ── status rules ───────────────────────────────────────────────────────────────

def test_officer_can_update_status(client, officer_token):
    ref = new_submitted(client)
    r = client.patch(f"/complaints/{ref}/status", json={"status": "Under Review"}, headers=hdr(officer_token))
    assert r.status_code == 200 and r.json()["status"] == "Under Review"


def test_officer_cannot_act_on_a_draft(client, officer_token):
    ref = new_draft(client)
    r = client.patch(f"/complaints/{ref}/status", json={"status": "Under Review"}, headers=hdr(officer_token))
    assert r.status_code == 409
    r2 = client.post(f"/complaints/{ref}/reassign", json={"officer_id": "off-a", "reason": "Test"}, headers=hdr(officer_token))
    assert r2.status_code == 409


def test_unknown_status_rejected(client, officer_token):
    ref = new_submitted(client)
    assert client.patch(f"/complaints/{ref}/status", json={"status": "FAKE"}, headers=hdr(officer_token)).status_code == 422


def test_officer_cannot_set_draft_submitted_or_escalated(client, officer_token):
    ref = new_submitted(client)
    for st in ("Draft", "Submitted", "Escalated"):
        assert client.patch(f"/complaints/{ref}/status", json={"status": st}, headers=hdr(officer_token)).status_code == 422


def test_resolve_creates_resolution_and_locks_status(client, officer_token):
    ref = new_submitted(client)
    r = client.patch(f"/complaints/{ref}/status", headers=hdr(officer_token),
                     json={"status": "Resolved", "action_taken": "Pothole repaired.",
                           "resolution_remarks": "Verified on site.", "actor_name": "Officer Demo"})
    assert r.status_code == 200
    data = r.json()
    assert data["resolution"]["action_taken"] == "Pothole repaired."
    assert data["resolution"]["resolved_by_name"] == "Officer Demo"
    again = client.patch(f"/complaints/{ref}/status", json={"status": "Under Review"}, headers=hdr(officer_token))
    assert again.status_code == 409


def test_audit_log_written_on_status_update(client, officer_token):
    ref = new_submitted(client)
    client.patch(f"/complaints/{ref}/status", json={"status": "Under Review"}, headers=hdr(officer_token))
    audit = client.get(f"/complaints/{ref}").json()["audit_log"]
    row = [a for a in audit if a["action"] == "STATUS_UPDATE"][0]
    assert row["from_status"] == "Submitted" and row["to_status"] == "Under Review"


def test_timeline_endpoint(client):
    ref = new_draft(client)
    events = client.get(f"/complaints/{ref}/timeline").json()
    assert len(events) >= 1 and events[0]["stage"] == "Draft"


# ── reassignment keeps history ────────────────────────────────────────────────

def test_reassign_preserves_previous_officer(client, officer_token):
    ref = new_submitted(client)
    r1 = client.post(f"/complaints/{ref}/reassign", json={"officer_id": "off-a", "reason": "Initial assignment"}, headers=hdr(officer_token))
    assert r1.status_code == 200 and r1.json()["status"] == "Assigned"
    assert r1.json()["assigned_officer"]["officer_id"] == "off-a"
    r2 = client.post(f"/complaints/{ref}/reassign", json={"officer_id": "off-b", "reason": "Wrong zone"}, headers=hdr(officer_token))
    assert r2.status_code == 200
    data = r2.json()
    assert data["assigned_officer"]["officer_id"] == "off-b"
    history = client.get(f"/complaints/{ref}/assignments").json()
    assert [h["officer_id"] for h in history] == ["off-a"]
    assert history[0]["ended_at"] is not None and history[0]["reason_ended"] == "Wrong zone"
    audit = [a for a in data["audit_log"] if a["action"] == "REASSIGN_OFFICER"][0]
    assert audit["from_status"] == "Assigned" and audit["to_status"] == "Assigned"
