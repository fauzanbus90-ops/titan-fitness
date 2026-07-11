"""Iteration 3: landing_page + /api/track/whatsapp-click + /api/admin/integrations."""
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
def auth_headers(client):
    r = client.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD}, timeout=15)
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['access_token']}", "Content-Type": "application/json"}


# ---------- LEAD landing_page ----------
class TestLeadLandingPage:
    def test_lead_with_landing_page_contact(self, client, auth_headers):
        unique_name = f"TEST_LP_Contact_{uuid.uuid4().hex[:6]}"
        payload = {
            "name": unique_name,
            "phone": "+919876500111",
            "source": "free_assessment_form",
            "landing_page": "/contact",
            "utm_source": "google",
            "utm_medium": "cpc",
            "utm_campaign": "summer-2026",
        }
        r = client.post(f"{API}/leads", json=payload, timeout=15)
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["landing_page"] == "/contact"
        assert d["utm_source"] == "google"
        # verify persistence via admin list
        r2 = requests.get(f"{API}/admin/leads", params={"q": unique_name}, headers=auth_headers, timeout=15)
        assert r2.status_code == 200
        items = r2.json()["items"]
        match = next((i for i in items if i["name"] == unique_name), None)
        assert match is not None
        assert match["landing_page"] == "/contact"

    def test_lead_with_landing_page_root(self, client, auth_headers):
        unique_name = f"TEST_LP_Root_{uuid.uuid4().hex[:6]}"
        payload = {
            "name": unique_name,
            "phone": "+919876500112",
            "source": "free_assessment_form",
            "landing_page": "/",
        }
        r = client.post(f"{API}/leads", json=payload, timeout=15)
        assert r.status_code == 200
        d = r.json()
        assert d["landing_page"] == "/"
        r2 = requests.get(f"{API}/admin/leads", params={"q": unique_name}, headers=auth_headers, timeout=15)
        match = next((i for i in r2.json()["items"] if i["name"] == unique_name), None)
        assert match is not None
        assert match["landing_page"] == "/"


# ---------- WHATSAPP CLICK TRACKING ----------
class TestWhatsAppClick:
    def test_track_whatsapp_click_success(self, client, auth_headers):
        # Pre-count whatsapp_click source
        r0 = requests.get(f"{API}/admin/leads", params={"source": "whatsapp_click"}, headers=auth_headers, timeout=15)
        before = r0.json()["total"]

        payload = {
            "landing_page": "/services",
            "referrer": "https://google.com/",
            "user_agent": "Mozilla/5.0 (test)",
            "intent": "book_free_trial",
        }
        r = client.post(f"{API}/track/whatsapp-click", json=payload, timeout=15)
        assert r.status_code == 200, r.text
        d = r.json()
        assert d.get("ok") is True
        assert "id" in d
        click_id = d["id"]

        # Verify appears in /api/admin/leads as whatsapp_click
        r2 = requests.get(f"{API}/admin/leads", params={"source": "whatsapp_click", "limit": 50},
                          headers=auth_headers, timeout=15)
        assert r2.status_code == 200
        after = r2.json()["total"]
        assert after == before + 1
        items = r2.json()["items"]
        match = next((i for i in items if i["id"] == click_id), None)
        assert match is not None, f"Created whatsapp_click id {click_id} not found"
        assert match["source"] == "whatsapp_click"
        assert match["name"] == "WhatsApp visitor"
        assert match["landing_page"] == "/services"

    def test_track_whatsapp_click_empty_payload(self, client):
        # All fields optional; empty body should still succeed
        r = client.post(f"{API}/track/whatsapp-click", json={}, timeout=15)
        assert r.status_code == 200
        assert r.json().get("ok") is True


# ---------- INTEGRATIONS ENDPOINT ----------
class TestIntegrations:
    def test_integrations_unauthorized(self):
        r = requests.get(f"{API}/admin/integrations", timeout=15)
        assert r.status_code == 401

    def test_integrations_authorized(self, auth_headers):
        r = requests.get(f"{API}/admin/integrations", headers=auth_headers, timeout=15)
        assert r.status_code == 200, r.text
        d = r.json()
        # email block
        assert "email" in d
        assert d["email"]["provider"] == "resend"
        assert d["email"]["enabled"] is False  # RESEND_API_KEY empty
        assert "sender" in d["email"]
        assert "notify_to" in d["email"]
        # webhooks block
        assert "webhooks" in d and isinstance(d["webhooks"], list)
        names = [w["name"] for w in d["webhooks"]]
        for expected in ["n8n", "google_sheets", "whatsapp_automation", "ai_calling"]:
            assert expected in names, f"missing webhook {expected}"
        # All disabled because env empty
        for w in d["webhooks"]:
            assert w["enabled"] is False, f"{w['name']} should be disabled when env empty"
            assert w.get("url_preview") in (None, ""), f"{w['name']} url_preview should be None"
            assert "env_key" in w
        # payload_shape
        assert "payload_shape" in d
        assert d["payload_shape"]["event"] == "lead.created"
