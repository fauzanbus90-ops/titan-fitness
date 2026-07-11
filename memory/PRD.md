# Titan Fitness Club — PRD

## Original Problem Statement
Build a large, premium, highly professional fitness website for a fictional gym brand called **Titan Fitness Club** in Andheri West, Mumbai. The site needs to look like a real business worth millions of rupees with strong trust signals, an 18-section single-page experience, multiple lead capture forms, AI chatbot (Titan AI Fitness Assistant), floating WhatsApp button, before/after gallery, 20+ testimonials, 20+ FAQs, 4 pricing tiers, and a conversion-focused design comparable to UFC Gym / Elite Fitness.

## Brand Facts (Static)
- Name: Titan Fitness Club | Tagline: Transform Your Body. Transform Your Life.
- Location: Andheri West, Mumbai
- Phone: +91 9060925236 | Email: mrfauzan9060@gmail.com
- Founded 2016 · 5,000+ members · 15+ trainers · 4.9 Google rating · 1,200+ reviews

## User Choices
- AI Chatbot: Claude Sonnet 4.5 via Emergent Universal Key
- Lead storage: MongoDB only (n8n / Sheets / WhatsApp automation later)
- Images: Curated Unsplash/Pexels fitness photos
- Blog: Static (5 articles)
- Theme: Deep black + bright red + white + dark gray (Elite/UFC inspired)
- Fonts: Bebas Neue (display) + Manrope (body)

## Architecture
- **Backend:** FastAPI + MongoDB (Motor). Routes prefixed with `/api`.
  - `POST /api/leads` + `GET /api/leads` — universal lead capture from forms
  - `POST /api/chat` — Claude Sonnet 4.5 multi-turn chat (history persisted)
  - `GET  /api/chat/history/{session_id}` — retrieve transcript
  - `POST /api/chat/lead` — incremental lead capture during chatbot flow
  - `GET  /api/health`, `GET /api/`
- **Frontend:** React 19 + Tailwind + Shadcn UI. Single-page (App.js orchestrates all sections).
  - Sections: Navbar, Hero, TrustBar, About, Services, Classes, Facilities, Programs, Team, SuccessStories, Testimonials, WhyChoose, Pricing, FreeAssessment, FAQ, Blog, Contact, Footer
  - Widgets: WhatsAppFloat (bottom-left), Chatbot (bottom-right)
- **Env:** EMERGENT_LLM_KEY in backend/.env (universal key)

## What's Been Implemented (Dec 2025)
- All 18 content sections rendered with premium dark-red theme
- Free Assessment + Contact lead forms → MongoDB
- AI chatbot fully wired to Claude Sonnet 4.5 with conversation history
- Floating WhatsApp button (deep-linked to +91 9060925236)
- 20 testimonials, 20 FAQs, 4 pricing tiers, 10 trainers, 8 programs, 10 classes
- Mobile responsive nav with hamburger menu
- Google Maps embed in Contact section
- data-testid on every interactive element

### Iteration 3 (Dec 2025) — Multi-page restructure + lead source tracking
- Public site refactored into 9 routes: `/`, `/about`, `/services`, `/membership`, `/classes`, `/trainers`, `/success`, `/faq`, `/contact`
- Homepage is now slim: Hero → short About → Services preview (6) → WhyChoose → Testimonials preview (6) → Success preview (3) → FAQ preview (6) → Free Assessment → Contact, each with "Learn More" CTAs to the full page
- Section components accept `preview` / `limit` props; reused on home and full pages
- New `landing_page` + UTM fields on every Lead (auto-captured on form submit)
- **WhatsApp click tracking**: `POST /api/track/whatsapp-click` logs every click as a `whatsapp_click` lead — attributes the landing page + intent
- **Integration fan-out**: `fan_out_to_integrations` posts every new lead (form / chatbot / WhatsApp) to 4 configurable webhooks: `N8N_WEBHOOK_URL`, `GOOGLE_SHEETS_WEBHOOK_URL`, `WHATSAPP_AUTOMATION_WEBHOOK_URL`, `AI_CALLING_WEBHOOK_URL` (all empty by default → graceful no-op)
- Admin dashboard "Integrations" tab shows live status of all 5 integrations + payload shape preview
- 32/32 backend pytest pass · all 9 public routes + SPA nav + slim CTAs verified

## P1 Backlog (next iterations)
- Admin dashboard to view leads/chat transcripts
- Email notification on new lead (Resend / SendGrid)
- Google Sheets + n8n + WhatsApp automation hooks
- Vapi voice agent integration
- Botpress webhook adapter (chatbot bridge)
- Real before/after image pairs (currently single hero images)

## P2 Backlog
- Booking calendar for trial slot
- Member portal / login
- Payment integration (Razorpay) for memberships
