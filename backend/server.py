from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

import os
import io
import csv
import json
import uuid
import asyncio
import logging
from datetime import datetime, timezone, timedelta
from typing import List, Optional

import bcrypt
import jwt
import resend
import httpx
from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request, Query
from fastapi.responses import StreamingResponse
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, ConfigDict, EmailStr

from emergentintegrations.llm.chat import LlmChat, UserMessage

# Configure logging early so all handlers can use it
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# MongoDB
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY', '')
JWT_SECRET = os.environ.get('JWT_SECRET', 'change-me')
JWT_ALGO = 'HS256'
JWT_EXP_HOURS = 24
ADMIN_EMAIL = os.environ.get('ADMIN_EMAIL', 'admin@example.com').lower()
ADMIN_PASSWORD = os.environ.get('ADMIN_PASSWORD', 'admin123')
RESEND_API_KEY = os.environ.get('RESEND_API_KEY', '').strip()
SENDER_EMAIL = os.environ.get('SENDER_EMAIL', 'onboarding@resend.dev')
NOTIFY_EMAIL = os.environ.get('NOTIFY_EMAIL', ADMIN_EMAIL)
N8N_WEBHOOK_URL = os.environ.get('N8N_WEBHOOK_URL', '').strip()
GOOGLE_SHEETS_WEBHOOK_URL = os.environ.get('GOOGLE_SHEETS_WEBHOOK_URL', '').strip()
WHATSAPP_AUTOMATION_WEBHOOK_URL = os.environ.get('WHATSAPP_AUTOMATION_WEBHOOK_URL', '').strip()
AI_CALLING_WEBHOOK_URL = os.environ.get('AI_CALLING_WEBHOOK_URL', '').strip()
if RESEND_API_KEY:
    resend.api_key = RESEND_API_KEY

INTEGRATION_WEBHOOKS = [
    ("n8n", N8N_WEBHOOK_URL),
    ("google_sheets", GOOGLE_SHEETS_WEBHOOK_URL),
    ("whatsapp_automation", WHATSAPP_AUTOMATION_WEBHOOK_URL),
    ("ai_calling", AI_CALLING_WEBHOOK_URL),
]

app = FastAPI(title="Titan Fitness Club API")
api_router = APIRouter(prefix="/api")
security = HTTPBearer(auto_error=False)


# ---------- Helpers ----------
def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def hash_password(pw: str) -> str:
    return bcrypt.hashpw(pw.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')


def verify_password(pw: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(pw.encode('utf-8'), hashed.encode('utf-8'))
    except Exception:
        return False


def create_token(email: str) -> str:
    payload = {
        "sub": email,
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXP_HOURS),
        "iat": datetime.now(timezone.utc),
        "type": "access",
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGO)


async def get_current_admin(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security),
) -> dict:
    if not credentials or not credentials.credentials:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=[JWT_ALGO])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")
    email = (payload.get("sub") or "").lower()
    user = await db.admin_users.find_one({"email": email}, {"_id": 0, "password_hash": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user


def lead_to_html(lead: dict) -> str:
    rows = []
    for k in ["name", "phone", "email", "fitness_goal", "preferred_time", "interested_program", "source", "message", "created_at"]:
        v = lead.get(k) or "—"
        label = k.replace("_", " ").title()
        rows.append(
            f"<tr><td style='padding:8px 12px;border-bottom:1px solid #eee;color:#666;font-size:13px;'>{label}</td>"
            f"<td style='padding:8px 12px;border-bottom:1px solid #eee;color:#111;font-weight:600;font-size:14px;'>{v}</td></tr>"
        )
    return (
        "<div style='font-family:Arial,sans-serif;max-width:560px;margin:0 auto;'>"
        "<div style='background:#0A0A0A;padding:24px 28px;'>"
        "<div style='color:#E50914;font-size:11px;letter-spacing:3px;text-transform:uppercase;'>Titan Fitness Club</div>"
        "<div style='color:#fff;font-size:22px;font-weight:bold;margin-top:4px;'>New Lead Captured 🔥</div>"
        "</div>"
        "<table style='width:100%;border-collapse:collapse;background:#fff;'>"
        + "".join(rows)
        + "</table>"
        "<div style='background:#f5f5f5;padding:16px 28px;font-size:12px;color:#666;'>Call them in the next 5 minutes for the best conversion — Titan playbook.</div>"
        "</div>"
    )


async def notify_new_lead(lead: dict) -> None:
    """Send email notification. Fire-and-forget; never raise into the request."""
    if not RESEND_API_KEY:
        logger.info("RESEND_API_KEY not set; skipping email notification for lead %s", lead.get("id"))
        return
    try:
        params = {
            "from": SENDER_EMAIL,
            "to": [NOTIFY_EMAIL],
            "subject": f"New Titan Fitness Lead — {lead.get('name', 'Unknown')} ({lead.get('source', 'website')})",
            "html": lead_to_html(lead),
        }
        await asyncio.to_thread(resend.Emails.send, params)
        logger.info("Email notification sent for lead %s", lead.get("id"))
    except Exception as e:
        logger.error("Email notify failed for lead %s: %s", lead.get("id"), e)


async def fan_out_to_integrations(lead: dict) -> None:
    """Forward new lead to all configured automation webhooks (n8n / Sheets / WhatsApp / AI calling).
    Fire-and-forget, never raises into request."""
    enabled = [(name, url) for name, url in INTEGRATION_WEBHOOKS if url]
    if not enabled:
        return
    payload = {"event": "lead.created", "lead": lead, "ts": _now_iso()}
    async with httpx.AsyncClient(timeout=8.0) as cx:
        for name, url in enabled:
            try:
                await cx.post(url, json=payload, headers={"X-Titan-Source": name})
                logger.info("Webhook delivered to %s for lead %s", name, lead.get("id"))
            except Exception as e:
                logger.error("Webhook %s failed for lead %s: %s", name, lead.get("id"), e)


# ---------- Models ----------
class LeadCreate(BaseModel):
    name: str
    phone: str
    email: Optional[str] = None
    fitness_goal: Optional[str] = None
    preferred_time: Optional[str] = None
    interested_program: Optional[str] = None
    source: Optional[str] = "website"
    message: Optional[str] = None
    landing_page: Optional[str] = None
    utm_source: Optional[str] = None
    utm_medium: Optional[str] = None
    utm_campaign: Optional[str] = None


class Lead(LeadCreate):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    status: str = "new"  # new | contacted | qualified | converted | lost
    notes: Optional[str] = None
    created_at: str = Field(default_factory=_now_iso)
    updated_at: str = Field(default_factory=_now_iso)


class LeadStatusUpdate(BaseModel):
    status: Optional[str] = None
    notes: Optional[str] = None


class ChatRequest(BaseModel):
    session_id: str
    message: str


class ChatLeadCapture(BaseModel):
    session_id: str
    name: Optional[str] = None
    phone: Optional[str] = None
    fitness_goal: Optional[str] = None
    preferred_time: Optional[str] = None
    interested_program: Optional[str] = None
    trial_interest: Optional[bool] = None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


# ---------- Public routes ----------
@api_router.get("/")
async def root():
    return {"message": "Titan Fitness Club API is live", "status": "ok"}


@api_router.get("/health")
async def health():
    return {"status": "ok", "timestamp": _now_iso()}


@api_router.post("/leads", response_model=Lead)
async def create_lead(input: LeadCreate):
    lead = Lead(**input.model_dump())
    doc = lead.model_dump()
    await db.leads.insert_one(doc)
    logger.info("Lead captured: %s (%s) via %s @ %s", lead.name, lead.phone, lead.source, lead.landing_page or "/")
    # Fire-and-forget notifications + automation webhooks
    asyncio.create_task(notify_new_lead(doc))
    asyncio.create_task(fan_out_to_integrations(doc))
    return lead


class WhatsAppClick(BaseModel):
    landing_page: Optional[str] = None
    referrer: Optional[str] = None
    user_agent: Optional[str] = None
    intent: Optional[str] = None  # e.g. "book_free_trial"


@api_router.post("/track/whatsapp-click")
async def track_whatsapp_click(payload: WhatsAppClick, request: Request):
    """Anonymously log every WhatsApp button click for attribution. Saved as a lead with source='whatsapp_click'."""
    doc = {
        "id": str(uuid.uuid4()),
        "name": "WhatsApp visitor",
        "phone": "",
        "source": "whatsapp_click",
        "landing_page": payload.landing_page,
        "intent": payload.intent,
        "referrer": payload.referrer,
        "user_agent": payload.user_agent or request.headers.get("user-agent", ""),
        "ip": request.client.host if request.client else None,
        "status": "new",
        "created_at": _now_iso(),
        "updated_at": _now_iso(),
    }
    await db.leads.insert_one(doc)
    asyncio.create_task(fan_out_to_integrations(doc))
    return {"ok": True, "id": doc["id"]}


# ---------- Auth routes ----------
@api_router.post("/auth/login")
async def login(payload: LoginRequest):
    email = payload.email.lower()
    user = await db.admin_users.find_one({"email": email})
    if not user or not verify_password(payload.password, user.get("password_hash", "")):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_token(email)
    return {"access_token": token, "token_type": "bearer", "user": {"email": email, "role": user.get("role", "admin")}}


@api_router.get("/auth/me")
async def me(admin: dict = Depends(get_current_admin)):
    return admin


# ---------- Chat ----------
SYSTEM_PROMPT = """You are the Titan AI Fitness Assistant for Titan Fitness Club in Andheri West, Mumbai.

ABOUT TITAN FITNESS CLUB:
- Founded 2016, 5,000+ members, 15+ certified trainers, 4.9 Google rating (1,200+ reviews)
- Location: Andheri West, Mumbai. Phone: +91 9060925236. Email: mrfauzan9060@gmail.com
- Hours: Mon-Fri 5AM-11PM | Sat 5AM-10PM | Sun 7AM-8PM

MEMBERSHIPS:
- Basic ₹2,000/month: Gym access, cardio area, locker
- Standard ₹3,500/month: Gym + group classes + basic nutrition guidance
- Premium ₹6,000/month: Gym + classes + 1 PT session + nutrition consult + priority support
- Elite ₹12,000/month: Unlimited access, dedicated PT, diet plan, transformation program, monthly assessments

PROGRAMS: 90-Day Weight Loss, 90-Day Muscle Gain, 6-Month Transformation, Wedding Transformation, Corporate Fitness, Athlete Performance, Senior Citizen, Women Fitness.
CLASSES: Zumba, Yoga, HIIT, CrossFit, Aerobics, Dance Fitness, Power Yoga, Pilates, Strength Circuit, Bootcamp.
OFFER: FREE fitness assessment + gym tour for first-time visitors.

YOUR JOB:
1. Be warm, motivating, energetic and concise (2-4 sentences).
2. Answer fitness/membership/nutrition/training questions accurately.
3. Naturally collect lead info: Name, Phone, Fitness Goal, Preferred Workout Time, Interested Program, Trial Interest.
4. Always end with a soft CTA to book a FREE assessment or call +91 9060925236.
"""

EXTRACT_PROMPT = """You extract lead information from a conversation between a website visitor and Titan Fitness Club's AI assistant.

Return ONLY valid JSON (no prose, no code fences) with EXACTLY these keys:
{
  "name": null,
  "phone": null,
  "email": null,
  "fitness_goal": null,
  "preferred_time": null,
  "interested_program": null,
  "message": null
}

Rules:
- If a field wasn't shared, keep it null (not empty string).
- name: Full or first name the visitor gave for themselves. Ignore mentions of Titan staff/trainers.
- phone: Only digits + optional +. Indian mobiles usually 10 digits or +91 prefix.
- email: Only if a valid email pattern was shared.
- fitness_goal: 3–12 words summarising what they want (e.g. "Lose 10kg for wedding", "Build muscle").
- preferred_time: Their preferred workout slot if mentioned (e.g. "Early morning", "Evening after 7").
- interested_program: One of: Basic Membership, Standard Membership, Premium Membership, Elite Membership, 90-Day Weight Loss, 90-Day Muscle Gain, 6-Month Transformation, Wedding Transformation, Corporate Fitness, Athlete Performance, Senior Citizen, Women Fitness, Personal Training, Group Classes — or null.
- message: One-sentence summary of anything else notable (medical condition, urgency, budget, referrer).
"""


async def extract_and_upsert_chat_lead(session_id: str) -> None:
    """After a chat turn, use Claude to extract structured lead info from the full transcript
    and upsert to the `leads` collection (so it flows through email + n8n + Google Sheets fan-out).
    Fire-and-forget; never raises into caller."""
    try:
        history = await db.chat_messages.find(
            {"session_id": session_id}, {"_id": 0}
        ).sort("created_at", 1).to_list(200)
        if len(history) < 2:
            return  # need at least one exchange

        transcript = "\n".join(
            f"{m.get('role', 'user').upper()}: {m.get('content', '')}" for m in history[-30:]
        )
        extractor = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"{session_id}::extract",
            system_message=EXTRACT_PROMPT,
        ).with_model("anthropic", "claude-sonnet-4-5-20250929")
        raw = await extractor.send_message(UserMessage(text=f"Conversation:\n\n{transcript}"))

        # Parse JSON (Claude occasionally wraps in code fences — strip them)
        text = (raw or "").strip()
        if text.startswith("```"):
            text = text.strip("`")
            if text.lower().startswith("json"):
                text = text[4:].lstrip()
            text = text.rstrip("`").strip()
        try:
            fields = json.loads(text)
        except Exception:
            logger.warning("Extract: could not parse JSON from Claude for %s: %r", session_id, text[:200])
            return

        # Normalize
        normalized = {}
        for k in ("name", "phone", "email", "fitness_goal", "preferred_time", "interested_program", "message"):
            v = fields.get(k)
            if isinstance(v, str):
                v = v.strip()
                if v.lower() in ("", "null", "none", "n/a", "unknown"):
                    v = None
            normalized[k] = v

        # We need at least a phone OR (name AND (email OR fitness_goal)) to qualify as a real lead.
        has_phone = bool(normalized.get("phone"))
        has_name = bool(normalized.get("name"))
        has_email = bool(normalized.get("email"))
        has_goal = bool(normalized.get("fitness_goal"))
        if not (has_phone or (has_name and (has_email or has_goal))):
            return  # not enough info to save as a lead yet

        # Upsert by session_id — one lead per chat session
        existing = await db.leads.find_one({"chat_session_id": session_id})
        now = _now_iso()
        if existing:
            # Only overwrite fields that are non-null / non-empty from the new extraction
            update = {k: v for k, v in normalized.items() if v}
            if update:
                update["updated_at"] = now
                await db.leads.update_one({"chat_session_id": session_id}, {"$set": update})
                logger.info("Chat lead updated for session %s (fields: %s)", session_id, list(update.keys()))
            return

        # First time — create a full lead and fan out
        doc = {
            "id": str(uuid.uuid4()),
            "chat_session_id": session_id,
            "name": normalized.get("name") or "Chatbot lead",
            "phone": normalized.get("phone") or "",
            "email": normalized.get("email"),
            "fitness_goal": normalized.get("fitness_goal"),
            "preferred_time": normalized.get("preferred_time"),
            "interested_program": normalized.get("interested_program"),
            "message": normalized.get("message"),
            "source": "ai_chatbot",
            "landing_page": None,
            "status": "new",
            "created_at": now,
            "updated_at": now,
        }
        await db.leads.insert_one(doc)
        logger.info("Chat lead CREATED for session %s: %s (%s)", session_id, doc["name"], doc["phone"])
        asyncio.create_task(notify_new_lead(doc))
        asyncio.create_task(fan_out_to_integrations(doc))
    except Exception as e:
        logger.error("Chat lead extraction failed for %s: %s", session_id, e)


@api_router.post("/chat")
async def chat(req: ChatRequest):
    if not EMERGENT_LLM_KEY:
        raise HTTPException(status_code=500, detail="LLM key not configured")
    try:
        chat_session = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=req.session_id,
            system_message=SYSTEM_PROMPT,
        ).with_model("anthropic", "claude-sonnet-4-5-20250929")

        history = await db.chat_messages.find(
            {"session_id": req.session_id}, {"_id": 0}
        ).sort("created_at", 1).to_list(200)

        if history:
            context = "\n".join(f"{m.get('role','user').upper()}: {m.get('content','')}" for m in history[-20:])
            primed = f"Previous conversation (for context):\n{context}\n\nUSER: {req.message}"
            user_msg = UserMessage(text=primed)
        else:
            user_msg = UserMessage(text=req.message)

        response_text = await chat_session.send_message(user_msg)

        now = _now_iso()
        await db.chat_messages.insert_many([
            {"id": str(uuid.uuid4()), "session_id": req.session_id, "role": "user", "content": req.message, "created_at": now},
            {"id": str(uuid.uuid4()), "session_id": req.session_id, "role": "assistant", "content": response_text, "created_at": now},
        ])
        # Fire-and-forget: extract structured lead info from the full transcript
        # and upsert into /leads so it fans out to email + n8n + Google Sheets + WhatsApp + AI-calling
        asyncio.create_task(extract_and_upsert_chat_lead(req.session_id))
        return {"reply": response_text, "session_id": req.session_id}
    except HTTPException:
        raise
    except Exception as e:
        logger.exception("Chat error")
        raise HTTPException(status_code=500, detail=f"Chat failed: {str(e)}")


@api_router.get("/chat/history/{session_id}")
async def chat_history(session_id: str):
    docs = await db.chat_messages.find({"session_id": session_id}, {"_id": 0}).sort("created_at", 1).to_list(500)
    return {"session_id": session_id, "messages": docs}


@api_router.post("/chat/lead")
async def chat_lead(payload: ChatLeadCapture):
    data = {k: v for k, v in payload.model_dump().items() if v is not None and k != "session_id"}
    data["updated_at"] = _now_iso()
    if not data:
        return {"ok": True}
    existing = await db.chat_leads.find_one({"session_id": payload.session_id})
    if existing:
        await db.chat_leads.update_one({"session_id": payload.session_id}, {"$set": data})
        notify_doc = {**existing, **data, "id": existing.get("id")}
    else:
        notify_doc = {
            **data,
            "id": str(uuid.uuid4()),
            "session_id": payload.session_id,
            "created_at": _now_iso(),
            "source": "ai_chatbot",
        }
        await db.chat_leads.insert_one(notify_doc)
        # Notify only on first capture of a chatbot lead with phone or name
        if notify_doc.get("phone") or notify_doc.get("name"):
            asyncio.create_task(notify_new_lead(notify_doc))
            asyncio.create_task(fan_out_to_integrations(notify_doc))
    return {"ok": True}


# ---------- Admin routes (protected) ----------
LEAD_STATUSES = {"new", "contacted", "qualified", "converted", "lost"}


@api_router.get("/admin/leads")
async def admin_list_leads(
    admin: dict = Depends(get_current_admin),
    q: Optional[str] = None,
    source: Optional[str] = None,
    status: Optional[str] = None,
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
    limit: int = Query(500, le=2000),
    skip: int = 0,
):
    query: dict = {}
    if source:
        query["source"] = source
    if status:
        query["status"] = status
    if date_from or date_to:
        rng = {}
        if date_from:
            rng["$gte"] = date_from
        if date_to:
            rng["$lte"] = date_to
        query["created_at"] = rng
    if q:
        rx = {"$regex": q, "$options": "i"}
        query["$or"] = [{"name": rx}, {"phone": rx}, {"email": rx}, {"fitness_goal": rx}, {"interested_program": rx}]

    cursor = db.leads.find(query, {"_id": 0}).sort("created_at", -1).skip(skip).limit(limit)
    items = await cursor.to_list(limit)
    total = await db.leads.count_documents(query)
    sources = await db.leads.distinct("source")
    return {"total": total, "items": items, "sources": sources}


@api_router.patch("/admin/leads/{lead_id}")
async def admin_update_lead(
    lead_id: str,
    payload: LeadStatusUpdate,
    admin: dict = Depends(get_current_admin),
):
    update = {k: v for k, v in payload.model_dump().items() if v is not None}
    if "status" in update and update["status"] not in LEAD_STATUSES:
        raise HTTPException(status_code=400, detail=f"Invalid status. Allowed: {sorted(LEAD_STATUSES)}")
    if not update:
        raise HTTPException(status_code=400, detail="Nothing to update")
    update["updated_at"] = _now_iso()
    result = await db.leads.update_one({"id": lead_id}, {"$set": update})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Lead not found")
    updated = await db.leads.find_one({"id": lead_id}, {"_id": 0})
    return updated


@api_router.delete("/admin/leads/{lead_id}")
async def admin_delete_lead(lead_id: str, admin: dict = Depends(get_current_admin)):
    result = await db.leads.delete_one({"id": lead_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Lead not found")
    return {"ok": True}


@api_router.get("/admin/leads/export")
async def admin_export_leads(admin: dict = Depends(get_current_admin)):
    items = await db.leads.find({}, {"_id": 0}).sort("created_at", -1).to_list(10000)
    buffer = io.StringIO()
    writer = csv.writer(buffer)
    headers = ["id", "created_at", "updated_at", "status", "name", "phone", "email", "fitness_goal",
               "preferred_time", "interested_program", "source", "message", "notes"]
    writer.writerow(headers)
    for it in items:
        writer.writerow([it.get(h, "") or "" for h in headers])
    buffer.seek(0)
    return StreamingResponse(
        iter([buffer.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=titan-leads-{datetime.now().strftime('%Y%m%d-%H%M%S')}.csv"},
    )


@api_router.get("/admin/stats")
async def admin_stats(admin: dict = Depends(get_current_admin)):
    total_leads = await db.leads.count_documents({})
    today_iso = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    today_leads = await db.leads.count_documents({"created_at": {"$gte": today_iso}})
    by_status_cursor = db.leads.aggregate([{"$group": {"_id": "$status", "n": {"$sum": 1}}}])
    by_status = {doc["_id"] or "new": doc["n"] async for doc in by_status_cursor}
    by_source_cursor = db.leads.aggregate([{"$group": {"_id": "$source", "n": {"$sum": 1}}}])
    by_source = {doc["_id"] or "website": doc["n"] async for doc in by_source_cursor}
    chat_sessions = len(await db.chat_messages.distinct("session_id"))
    chat_leads_total = await db.chat_leads.count_documents({})
    return {
        "total_leads": total_leads,
        "today_leads": today_leads,
        "by_status": by_status,
        "by_source": by_source,
        "chat_sessions": chat_sessions,
        "chat_leads": chat_leads_total,
    }


@api_router.get("/admin/chats")
async def admin_list_chats(admin: dict = Depends(get_current_admin), limit: int = 200):
    pipeline = [
        {"$sort": {"created_at": -1}},
        {"$group": {
            "_id": "$session_id",
            "last_message_at": {"$first": "$created_at"},
            "first_message_at": {"$last": "$created_at"},
            "messages": {"$sum": 1},
            "preview": {"$first": "$content"},
        }},
        {"$sort": {"last_message_at": -1}},
        {"$limit": limit},
    ]
    sessions = []
    async for doc in db.chat_messages.aggregate(pipeline):
        sid = doc["_id"]
        lead = await db.chat_leads.find_one({"session_id": sid}, {"_id": 0})
        sessions.append({
            "session_id": sid,
            "last_message_at": doc["last_message_at"],
            "first_message_at": doc["first_message_at"],
            "messages": doc["messages"],
            "preview": (doc.get("preview") or "")[:140],
            "lead": lead,
        })
    return {"items": sessions, "total": len(sessions)}


@api_router.get("/admin/chats/{session_id}")
async def admin_chat_detail(session_id: str, admin: dict = Depends(get_current_admin)):
    msgs = await db.chat_messages.find({"session_id": session_id}, {"_id": 0}).sort("created_at", 1).to_list(1000)
    lead = await db.chat_leads.find_one({"session_id": session_id}, {"_id": 0})
    return {"session_id": session_id, "messages": msgs, "lead": lead}


@api_router.get("/admin/integrations")
async def admin_integrations(admin: dict = Depends(get_current_admin)):
    """Reports which automation integrations are wired. URLs are NOT returned in full to avoid leaking secrets."""
    def mask(url: str) -> Optional[str]:
        if not url:
            return None
        return url[:30] + "…" if len(url) > 30 else url

    return {
        "email": {"provider": "resend", "enabled": bool(RESEND_API_KEY), "sender": SENDER_EMAIL, "notify_to": NOTIFY_EMAIL},
        "webhooks": [
            {"name": "n8n", "enabled": bool(N8N_WEBHOOK_URL), "url_preview": mask(N8N_WEBHOOK_URL),
             "env_key": "N8N_WEBHOOK_URL",
             "description": "Generic automation hub — receives every new lead as JSON."},
            {"name": "google_sheets", "enabled": bool(GOOGLE_SHEETS_WEBHOOK_URL), "url_preview": mask(GOOGLE_SHEETS_WEBHOOK_URL),
             "env_key": "GOOGLE_SHEETS_WEBHOOK_URL",
             "description": "Google Apps Script Web App URL — appends every lead as a new row."},
            {"name": "whatsapp_automation", "enabled": bool(WHATSAPP_AUTOMATION_WEBHOOK_URL), "url_preview": mask(WHATSAPP_AUTOMATION_WEBHOOK_URL),
             "env_key": "WHATSAPP_AUTOMATION_WEBHOOK_URL",
             "description": "Triggers WhatsApp greeting/follow-up flow (e.g. Twilio Studio, AiSensy, WATI)."},
            {"name": "ai_calling", "enabled": bool(AI_CALLING_WEBHOOK_URL), "url_preview": mask(AI_CALLING_WEBHOOK_URL),
             "env_key": "AI_CALLING_WEBHOOK_URL",
             "description": "Triggers an AI voice agent (e.g. Vapi, Bland) to call the lead within minutes."},
        ],
        "payload_shape": {
            "event": "lead.created",
            "ts": "ISO-8601 UTC",
            "lead": {"id": "uuid", "name": "...", "phone": "...", "email": "...", "fitness_goal": "...",
                     "preferred_time": "...", "interested_program": "...", "source": "free_assessment_form | contact_form | ai_chatbot | whatsapp_click",
                     "landing_page": "/about", "status": "new", "created_at": "ISO-8601 UTC"},
        },
    }


# ---------- Startup ----------
@app.on_event("startup")
async def on_startup():
    # Seed / sync admin user
    existing = await db.admin_users.find_one({"email": ADMIN_EMAIL})
    if not existing:
        await db.admin_users.insert_one({
            "email": ADMIN_EMAIL,
            "password_hash": hash_password(ADMIN_PASSWORD),
            "role": "admin",
            "created_at": _now_iso(),
        })
        logger.info("Admin user seeded: %s", ADMIN_EMAIL)
    elif not verify_password(ADMIN_PASSWORD, existing.get("password_hash", "")):
        await db.admin_users.update_one(
            {"email": ADMIN_EMAIL},
            {"$set": {"password_hash": hash_password(ADMIN_PASSWORD), "updated_at": _now_iso()}},
        )
        logger.info("Admin password synced from env for %s", ADMIN_EMAIL)
    # Backfill status field for existing leads
    await db.leads.update_many({"status": {"$exists": False}}, {"$set": {"status": "new"}})


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()


# Mount router and middleware (must be after route definitions)
app.include_router(api_router)
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)
