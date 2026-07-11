"""Backend test suite for Titan Fitness Club API."""
import os
import time
import uuid
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://titans-fitness-3.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"


@pytest.fixture(scope="session")
def client():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


# ---------- Health/Root ----------
class TestHealth:
    def test_root(self, client):
        r = client.get(f"{API}/", timeout=15)
        assert r.status_code == 200
        data = r.json()
        assert data.get("status") == "ok"
        assert "message" in data

    def test_health(self, client):
        r = client.get(f"{API}/health", timeout=15)
        assert r.status_code == 200
        data = r.json()
        assert data.get("status") == "ok"
        assert "timestamp" in data


# ---------- Leads ----------
class TestLeads:
    created_lead_id = None

    def test_create_lead(self, client):
        payload = {
            "name": "TEST_John Doe",
            "phone": "+919999999999",
            "email": "test_john@example.com",
            "fitness_goal": "Weight Loss",
            "preferred_time": "Morning",
            "interested_program": "90-Day Weight Loss",
            "source": "assessment_form",
        }
        r = client.post(f"{API}/leads", json=payload, timeout=15)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["name"] == payload["name"]
        assert data["phone"] == payload["phone"]
        assert data["email"] == payload["email"]
        assert data["source"] == "assessment_form"
        assert "id" in data and isinstance(data["id"], str)
        assert "created_at" in data
        TestLeads.created_lead_id = data["id"]

    def test_create_lead_minimal(self, client):
        payload = {"name": "TEST_Minimal", "phone": "+919000000001", "source": "contact_form"}
        r = client.post(f"{API}/leads", json=payload, timeout=15)
        assert r.status_code == 200
        data = r.json()
        assert data["source"] == "contact_form"
        assert data["name"] == "TEST_Minimal"

    def test_create_lead_missing_required(self, client):
        # missing phone
        r = client.post(f"{API}/leads", json={"name": "TEST_only"}, timeout=15)
        assert r.status_code == 422

    def test_list_leads_persisted(self, client):
        r = client.get(f"{API}/leads?limit=50", timeout=15)
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        assert len(data) >= 2
        # Verify our created lead is present
        ids = [d.get("id") for d in data]
        assert TestLeads.created_lead_id in ids
        # Verify sort desc by created_at
        created_times = [d.get("created_at") for d in data if d.get("created_at")]
        assert created_times == sorted(created_times, reverse=True)


# ---------- Chat (LLM) ----------
class TestChat:
    session_id = f"test-{uuid.uuid4()}"

    def test_chat_first_turn(self, client):
        payload = {"session_id": TestChat.session_id, "message": "Hi! My name is TestUser and I want to lose weight."}
        r = client.post(f"{API}/chat", json=payload, timeout=60)
        assert r.status_code == 200, r.text
        data = r.json()
        assert "reply" in data and isinstance(data["reply"], str) and len(data["reply"]) > 0
        assert data["session_id"] == TestChat.session_id

    def test_chat_second_turn_context(self, client):
        # Multi-turn: should remember name from first turn
        time.sleep(1)
        payload = {"session_id": TestChat.session_id, "message": "What is my name?"}
        r = client.post(f"{API}/chat", json=payload, timeout=60)
        assert r.status_code == 200, r.text
        data = r.json()
        reply_lower = data["reply"].lower()
        # Should contain "testuser" demonstrating context preservation
        assert "testuser" in reply_lower, f"Expected name recall in reply, got: {data['reply']}"

    def test_chat_history(self, client):
        r = client.get(f"{API}/chat/history/{TestChat.session_id}", timeout=15)
        assert r.status_code == 200
        data = r.json()
        assert data["session_id"] == TestChat.session_id
        msgs = data["messages"]
        assert len(msgs) >= 4  # 2 user + 2 assistant
        # ordered ascending
        roles = [m["role"] for m in msgs]
        assert roles[0] == "user"
        assert roles[1] == "assistant"

    def test_chat_lead_capture(self, client):
        payload = {
            "session_id": TestChat.session_id,
            "name": "TEST_ChatLead",
            "phone": "+919876543210",
            "fitness_goal": "Muscle Gain",
            "preferred_time": "Evening",
            "interested_program": "90-Day Muscle Gain",
            "trial_interest": True,
        }
        r = client.post(f"{API}/chat/lead", json=payload, timeout=15)
        assert r.status_code == 200
        data = r.json()
        assert data.get("ok") is True

    def test_chat_lead_upsert(self, client):
        # Upsert again same session_id
        payload = {"session_id": TestChat.session_id, "fitness_goal": "Weight Loss"}
        r = client.post(f"{API}/chat/lead", json=payload, timeout=15)
        assert r.status_code == 200
        assert r.json().get("ok") is True
