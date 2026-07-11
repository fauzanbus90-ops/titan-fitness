"""Iteration 5 tests: chatbot auto-extract → /leads upsert by chat_session_id.

Feature under test:
- After each /api/chat turn, backend calls a second Claude pass with EXTRACT_PROMPT.
- If enough info is present (phone OR (name AND (email OR fitness_goal))), an entry is
  inserted into /leads with source='ai_chatbot', chat_session_id=<sid>.
- Subsequent turns UPSERT on the SAME lead (dedup by chat_session_id).
- Should NOT crash when RESEND_API_KEY / webhook URLs are empty (graceful degrade).
- POST /api/chat latency should NOT be blocked by the extra Claude call (asyncio.create_task).
"""
import os
import time
import uuid
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://titans-fitness-3.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"

ADMIN_EMAIL = "mrfauzan9060@gmail.com"
ADMIN_PASSWORD = "TitanAdmin@2025"

# Total time to wait for the fire-and-forget extraction task to complete
EXTRACT_WAIT_SECS = 12


@pytest.fixture(scope="session")
def client():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="session")
def auth_headers(client):
    r = client.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD}, timeout=15)
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['access_token']}", "Content-Type": "application/json"}


def _get_chatbot_lead_by_session(auth_headers, session_id):
    """Return the ai_chatbot lead for a given chat_session_id, or None."""
    r = requests.get(
        f"{API}/admin/leads",
        params={"source": "ai_chatbot", "limit": 500},
        headers=auth_headers,
        timeout=15,
    )
    assert r.status_code == 200, r.text
    for item in r.json().get("items", []):
        if item.get("chat_session_id") == session_id:
            return item
    return None


# ---------- REGRESSION: /api/chat still works ----------
class TestChatBasics:
    def test_chat_basic_response(self, client):
        sid = f"test-basic-{uuid.uuid4()}"
        r = client.post(f"{API}/chat", json={"session_id": sid, "message": "Hi, what are your prices?"}, timeout=60)
        assert r.status_code == 200, r.text
        data = r.json()
        assert "reply" in data and isinstance(data["reply"], str) and len(data["reply"]) > 0
        assert data["session_id"] == sid

    def test_chat_latency_under_15s(self, client):
        """Extraction runs as asyncio.create_task; /api/chat response should not be blocked."""
        sid = f"test-lat-{uuid.uuid4()}"
        t0 = time.time()
        r = client.post(
            f"{API}/chat",
            json={"session_id": sid, "message": "Hello, I want to lose weight for my wedding"},
            timeout=30,
        )
        elapsed = time.time() - t0
        assert r.status_code == 200
        assert elapsed < 15.0, f"POST /api/chat took {elapsed:.1f}s — extraction may be blocking"


# ---------- AUTO-EXTRACT: no PII yet → no lead created ----------
class TestExtractNoInfo:
    def test_casual_chit_chat_creates_no_lead(self, client, auth_headers):
        sid = f"test-noinfo-{uuid.uuid4()}"
        # Send two very generic messages with no name/phone/email/goal
        r1 = client.post(f"{API}/chat", json={"session_id": sid, "message": "hi"}, timeout=60)
        assert r1.status_code == 200
        r2 = client.post(f"{API}/chat", json={"session_id": sid, "message": "what are your prices?"}, timeout=60)
        assert r2.status_code == 200

        time.sleep(EXTRACT_WAIT_SECS)

        lead = _get_chatbot_lead_by_session(auth_headers, sid)
        assert lead is None, f"No lead should be created without PII, but got: {lead}"


# ---------- AUTO-EXTRACT: with info → lead created + upserted ----------
class TestExtractWithInfo:
    session_id = f"test-info-{uuid.uuid4()}"

    def test_extract_creates_lead_with_name_phone_goal(self, client, auth_headers):
        r = client.post(
            f"{API}/chat",
            json={
                "session_id": TestExtractWithInfo.session_id,
                "message": "Hi I am Rahul Sharma, my number is 9876543210, I want to lose 15kg for my wedding in April",
            },
            timeout=60,
        )
        assert r.status_code == 200, r.text

        time.sleep(EXTRACT_WAIT_SECS)

        lead = _get_chatbot_lead_by_session(auth_headers, TestExtractWithInfo.session_id)
        assert lead is not None, "Chatbot lead should have been created after providing name/phone/goal"

        assert lead.get("source") == "ai_chatbot"
        assert lead.get("chat_session_id") == TestExtractWithInfo.session_id
        assert lead.get("status") == "new"

        # Name should contain "Rahul"
        name = (lead.get("name") or "").lower()
        assert "rahul" in name, f"Expected 'rahul' in name, got: {lead.get('name')}"

        # Phone should contain 9876543210 digits
        phone_digits = "".join(c for c in (lead.get("phone") or "") if c.isdigit())
        assert "9876543210" in phone_digits, f"Expected phone 9876543210, got: {lead.get('phone')}"

        # Fitness goal should reference wedding or weight loss
        goal = (lead.get("fitness_goal") or "").lower()
        assert ("lose" in goal) or ("weight" in goal) or ("wedding" in goal) or ("15" in goal), (
            f"Expected fitness_goal to include lose/weight/wedding, got: {lead.get('fitness_goal')}"
        )

    def test_extract_upserts_on_second_turn(self, client, auth_headers):
        """Same chat_session_id → should UPDATE, not create a duplicate."""
        # Count leads for this session before
        before = _get_chatbot_lead_by_session(auth_headers, TestExtractWithInfo.session_id)
        assert before is not None, "Prerequisite: lead from previous test should exist"
        before_id = before["id"]

        r = client.post(
            f"{API}/chat",
            json={
                "session_id": TestExtractWithInfo.session_id,
                "message": "my email is rahul.s@example.com and I prefer early morning workouts",
            },
            timeout=60,
        )
        assert r.status_code == 200

        time.sleep(EXTRACT_WAIT_SECS)

        # Verify only ONE lead exists for this session
        r_all = requests.get(
            f"{API}/admin/leads",
            params={"source": "ai_chatbot", "limit": 500},
            headers=auth_headers,
            timeout=15,
        )
        assert r_all.status_code == 200
        matches = [i for i in r_all.json()["items"] if i.get("chat_session_id") == TestExtractWithInfo.session_id]
        assert len(matches) == 1, f"Expected exactly 1 lead per session (upsert), got {len(matches)}"

        after = matches[0]
        # Same lead id → upsert (not create)
        assert after["id"] == before_id, "Lead id changed — upsert broke and created a duplicate"

        # New fields should now be populated
        email = (after.get("email") or "").lower()
        assert "rahul.s@example.com" in email or "rahul" in email, (
            f"Expected email captured on second turn, got: {after.get('email')}"
        )
        pref = (after.get("preferred_time") or "").lower()
        assert ("morning" in pref) or ("early" in pref), (
            f"Expected preferred_time to reflect morning, got: {after.get('preferred_time')}"
        )

        # Original phone should still be intact (upsert should NOT clobber with null)
        phone_digits = "".join(c for c in (after.get("phone") or "") if c.isdigit())
        assert "9876543210" in phone_digits, f"Phone lost on upsert: {after.get('phone')}"


# ---------- REGRESSION: form-based leads still work ----------
class TestFormLeadsRegression:
    def test_form_lead_still_creates(self, client, auth_headers):
        unique_name = f"TEST_Iter5_FormLead_{uuid.uuid4().hex[:6]}"
        payload = {
            "name": unique_name,
            "phone": "+919000012345",
            "source": "free_assessment_form",
            "landing_page": "/contact",
            "fitness_goal": "Muscle gain",
        }
        r = client.post(f"{API}/leads", json=payload, timeout=15)
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["source"] == "free_assessment_form"

        # Verify in admin list
        r2 = requests.get(
            f"{API}/admin/leads",
            params={"q": unique_name},
            headers=auth_headers,
            timeout=15,
        )
        assert r2.status_code == 200
        items = r2.json()["items"]
        assert any(i["name"] == unique_name and i["source"] == "free_assessment_form" for i in items), (
            f"Form lead not in admin list: {items}"
        )

    def test_whatsapp_click_still_creates(self, client, auth_headers):
        r = client.post(
            f"{API}/track/whatsapp-click",
            json={"landing_page": "/services", "intent": "iter5_regression"},
            timeout=15,
        )
        assert r.status_code == 200
        wid = r.json()["id"]

        r2 = requests.get(
            f"{API}/admin/leads",
            params={"source": "whatsapp_click", "limit": 50},
            headers=auth_headers,
            timeout=15,
        )
        assert r2.status_code == 200
        assert any(i["id"] == wid for i in r2.json()["items"])


# ---------- ADMIN: PATCH status on chatbot lead ----------
class TestAdminChatLeadUpdate:
    def test_patch_status_on_chatbot_lead(self, client, auth_headers):
        # Use the lead from TestExtractWithInfo if it exists; else create a new session and extract one
        lead = _get_chatbot_lead_by_session(auth_headers, TestExtractWithInfo.session_id)
        if lead is None:
            pytest.skip("No chatbot lead available to update — prior extraction test failed")

        lead_id = lead["id"]
        r = requests.patch(
            f"{API}/admin/leads/{lead_id}",
            json={"status": "contacted", "notes": "TEST_iter5 note"},
            headers=auth_headers,
            timeout=15,
        )
        assert r.status_code == 200, r.text
        updated = r.json()
        assert updated["status"] == "contacted"
        assert updated.get("notes") == "TEST_iter5 note"

        # GET back to confirm persistence
        r2 = requests.get(
            f"{API}/admin/leads",
            params={"q": lead.get("name") or "Rahul", "limit": 50},
            headers=auth_headers,
            timeout=15,
        )
        assert r2.status_code == 200
        found = next((i for i in r2.json()["items"] if i["id"] == lead_id), None)
        assert found is not None
        assert found["status"] == "contacted"
