"""Iteration 2: Auth + Admin Dashboard + Email graceful-noop tests."""
import os
import uuid
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://titans-fitness-3.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"

ADMIN_EMAIL = "mrfauzan9060@gmail.com"
ADMIN_PASSWORD = "TitanAdmin@2025"


@pytest.fixture(scope="session")
def client():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="session")
def token(client):
    r = client.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD}, timeout=15)
    assert r.status_code == 200, f"login failed: {r.status_code} {r.text}"
    data = r.json()
    assert "access_token" in data and isinstance(data["access_token"], str)
    assert data.get("token_type") == "bearer"
    assert data["user"]["email"] == ADMIN_EMAIL
    return data["access_token"]


@pytest.fixture(scope="session")
def auth_headers(token):
    return {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}


# ---------- AUTH ----------
class TestAuth:
    def test_login_success(self, client):
        r = client.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD}, timeout=15)
        assert r.status_code == 200
        d = r.json()
        assert d["user"]["email"] == ADMIN_EMAIL
        assert d["user"]["role"] == "admin"
        assert len(d["access_token"]) > 20

    def test_login_wrong_password(self, client):
        r = client.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": "WrongPass!"}, timeout=15)
        assert r.status_code == 401

    def test_login_wrong_email(self, client):
        r = client.post(f"{API}/auth/login", json={"email": "nobody@example.com", "password": "x"}, timeout=15)
        assert r.status_code == 401

    def test_me_with_token(self, client, auth_headers):
        r = client.get(f"{API}/auth/me", headers=auth_headers, timeout=15)
        assert r.status_code == 200
        d = r.json()
        assert d["email"] == ADMIN_EMAIL
        assert "password_hash" not in d

    def test_me_without_token(self, client):
        r = requests.get(f"{API}/auth/me", timeout=15)
        assert r.status_code == 401

    def test_me_with_invalid_token(self, client):
        r = requests.get(f"{API}/auth/me", headers={"Authorization": "Bearer invalid.token.here"}, timeout=15)
        assert r.status_code == 401


# ---------- ADMIN STATS ----------
class TestStats:
    def test_stats_unauthorized(self):
        r = requests.get(f"{API}/admin/stats", timeout=15)
        assert r.status_code == 401

    def test_stats_authorized(self, auth_headers):
        r = requests.get(f"{API}/admin/stats", headers=auth_headers, timeout=15)
        assert r.status_code == 200
        d = r.json()
        for k in ["total_leads", "today_leads", "by_status", "by_source", "chat_sessions", "chat_leads"]:
            assert k in d, f"missing {k}"
        assert isinstance(d["total_leads"], int)
        assert isinstance(d["by_status"], dict)


# ---------- EMAIL NOTIFY GRACEFUL + LEAD CREATE ----------
class TestEmailGraceful:
    """Confirms lead creation succeeds even with empty RESEND_API_KEY."""
    created_id = None

    def test_create_lead_with_empty_resend_key(self, client, auth_headers):
        # Pre-count
        r0 = requests.get(f"{API}/admin/leads", headers=auth_headers, timeout=15)
        assert r0.status_code == 200
        before = r0.json()["total"]

        payload = {
            "name": "TEST_EmailNoop User",
            "phone": "+919876500001",
            "email": "test_noop@example.com",
            "fitness_goal": "Weight Loss",
            "interested_program": "90-Day Weight Loss",
            "source": "free_assessment_form",
        }
        r = client.post(f"{API}/leads", json=payload, timeout=15)
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["name"] == "TEST_EmailNoop User"
        assert d["status"] == "new"
        TestEmailGraceful.created_id = d["id"]

        # Confirm count incremented
        r2 = requests.get(f"{API}/admin/leads", headers=auth_headers, timeout=15)
        assert r2.status_code == 200
        after = r2.json()["total"]
        assert after == before + 1


# ---------- ADMIN LEADS LIST ----------
class TestAdminLeads:
    test_lead_id = None

    def test_list_unauthorized(self):
        r = requests.get(f"{API}/admin/leads", timeout=15)
        assert r.status_code == 401

    def test_list_basic(self, auth_headers):
        r = requests.get(f"{API}/admin/leads", headers=auth_headers, timeout=15)
        assert r.status_code == 200
        d = r.json()
        assert set(d.keys()) >= {"total", "items", "sources"}
        assert isinstance(d["items"], list)
        if d["items"]:
            TestAdminLeads.test_lead_id = d["items"][0]["id"]

    def test_list_filter_source(self, client, auth_headers):
        # Seed with known source
        client.post(f"{API}/leads", json={"name": "TEST_Src", "phone": "+919000000111", "source": "free_assessment_form"}, timeout=15)
        r = requests.get(f"{API}/admin/leads", params={"source": "free_assessment_form"}, headers=auth_headers, timeout=15)
        assert r.status_code == 200
        d = r.json()
        for it in d["items"]:
            assert it["source"] == "free_assessment_form"

    def test_list_filter_status(self, auth_headers):
        r = requests.get(f"{API}/admin/leads", params={"status": "new"}, headers=auth_headers, timeout=15)
        assert r.status_code == 200
        for it in r.json()["items"]:
            assert it["status"] == "new"

    def test_list_search_q(self, client, auth_headers):
        unique = f"TEST_Search_{uuid.uuid4().hex[:6]}"
        client.post(f"{API}/leads", json={"name": unique, "phone": "+919000000222"}, timeout=15)
        r = requests.get(f"{API}/admin/leads", params={"q": unique}, headers=auth_headers, timeout=15)
        assert r.status_code == 200
        d = r.json()
        assert d["total"] >= 1
        assert any(unique in (it.get("name") or "") for it in d["items"])

    def test_list_date_filter(self, auth_headers):
        # past range — should return 0
        r = requests.get(f"{API}/admin/leads", params={"date_from": "2000-01-01", "date_to": "2000-01-02"}, headers=auth_headers, timeout=15)
        assert r.status_code == 200
        assert r.json()["total"] == 0


# ---------- PATCH / DELETE LEAD ----------
class TestAdminLeadMutations:
    target_id = None

    def test_create_target(self, client):
        r = client.post(f"{API}/leads", json={"name": "TEST_Mutate", "phone": "+919000000333", "source": "free_assessment_form"}, timeout=15)
        assert r.status_code == 200
        TestAdminLeadMutations.target_id = r.json()["id"]

    def test_patch_invalid_status(self, auth_headers):
        assert TestAdminLeadMutations.target_id
        r = requests.patch(f"{API}/admin/leads/{TestAdminLeadMutations.target_id}",
                           json={"status": "foo"}, headers=auth_headers, timeout=15)
        assert r.status_code == 400

    def test_patch_nonexistent(self, auth_headers):
        r = requests.patch(f"{API}/admin/leads/does-not-exist-xyz",
                           json={"status": "contacted"}, headers=auth_headers, timeout=15)
        assert r.status_code == 404

    def test_patch_status_contacted_changes_updated_at(self, auth_headers):
        lid = TestAdminLeadMutations.target_id
        # Get pre-state
        r0 = requests.get(f"{API}/admin/leads", params={"q": "TEST_Mutate"}, headers=auth_headers, timeout=15)
        before = next((i for i in r0.json()["items"] if i["id"] == lid), None)
        assert before is not None
        prev_updated = before["updated_at"]
        # Patch
        r = requests.patch(f"{API}/admin/leads/{lid}", json={"status": "contacted"}, headers=auth_headers, timeout=15)
        assert r.status_code == 200
        d = r.json()
        assert d["status"] == "contacted"
        assert d["updated_at"] != prev_updated

    def test_delete_lead(self, auth_headers):
        lid = TestAdminLeadMutations.target_id
        r = requests.delete(f"{API}/admin/leads/{lid}", headers=auth_headers, timeout=15)
        assert r.status_code == 200
        # Confirm deletion
        r2 = requests.get(f"{API}/admin/leads", params={"q": "TEST_Mutate"}, headers=auth_headers, timeout=15)
        ids = [i["id"] for i in r2.json()["items"]]
        assert lid not in ids
        # Subsequent delete should 404
        r3 = requests.delete(f"{API}/admin/leads/{lid}", headers=auth_headers, timeout=15)
        assert r3.status_code == 404


# ---------- CSV EXPORT ----------
class TestCsvExport:
    def test_export_unauthorized(self):
        r = requests.get(f"{API}/admin/leads/export", timeout=15)
        assert r.status_code == 401

    def test_export_returns_csv(self, auth_headers):
        r = requests.get(f"{API}/admin/leads/export", headers=auth_headers, timeout=15)
        assert r.status_code == 200
        assert "text/csv" in r.headers.get("content-type", "")
        assert "attachment" in r.headers.get("content-disposition", "")
        text = r.text
        # header row
        first = text.splitlines()[0]
        for col in ["id", "created_at", "status", "name", "phone"]:
            assert col in first


# ---------- ADMIN CHATS ----------
class TestAdminChats:
    session_id = f"adm-test-{uuid.uuid4()}"

    def test_seed_chat(self, client):
        # create at least one chat session to aggregate
        r = client.post(f"{API}/chat", json={"session_id": TestAdminChats.session_id, "message": "Hello, I want to lose weight."}, timeout=60)
        assert r.status_code == 200

    def test_list_chats(self, auth_headers):
        r = requests.get(f"{API}/admin/chats", headers=auth_headers, timeout=15)
        assert r.status_code == 200
        d = r.json()
        assert "items" in d and isinstance(d["items"], list)
        assert any(s["session_id"] == TestAdminChats.session_id for s in d["items"])
        target = next(s for s in d["items"] if s["session_id"] == TestAdminChats.session_id)
        for k in ["session_id", "last_message_at", "messages", "preview"]:
            assert k in target

    def test_chat_detail(self, auth_headers):
        r = requests.get(f"{API}/admin/chats/{TestAdminChats.session_id}", headers=auth_headers, timeout=15)
        assert r.status_code == 200
        d = r.json()
        assert d["session_id"] == TestAdminChats.session_id
        assert isinstance(d["messages"], list) and len(d["messages"]) >= 2

    def test_chat_detail_unauth(self):
        r = requests.get(f"{API}/admin/chats/{TestAdminChats.session_id}", timeout=15)
        assert r.status_code == 401
