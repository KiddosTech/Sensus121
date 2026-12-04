# Sensus121 Current State

## 1. Project Phase: AI Model Quota, Paid Class Tiers & Selfhost Edition
- **Status**: Updated with Groq GPT OSS 20B / Qwen 3.8 27B AI Model support (12 Usage/Month Free quota), renamed Cloud Classes (Business Class, Priority Class 75K/5 Months, Executive Class), and Selfhost Editions (120K One-Time, 95K/mo Powerful, 50K/mo Standard, 25K/mo Lite).
- **Last Updated**: 2026-12-04T18:53:30+07:00

---

## 2. Completed Milestones & Components

### A. AI Model & Free Monthly Quota (`server/src/parser.js`, `server/src/routes/api.js`, `frontend/`)
- [x] Added selectable Groq AI models:
  - **GPT OSS 20B** (`openai/gpt-oss-20b`)
  - **Qwen 3.8 27B** (`qwen-3.8-27b`)
- [x] Enforced **12 Usage / Month** AI parsing quota for **Free** tier users, with automatic fallback to the Indonesian railway heuristic regex engine when the monthly quota is reached.
- [x] Added `/api/ai/status` and `/api/ai/model` endpoints, plus a live AI Model & Quota pill in the header and model selector in Settings.

### B. Cloud Classes & Priority Class (`server/src/supabase.js`, `frontend/index.html`, `frontend/src/app.js`)
- [x] Renamed **PRO** -> **Business Class** (`BUSINESS`, Rp 25.000/month; demo keys `SENSUS-DEMO-BUSINESS` and legacy `SENSUS-DEMO-PRO`).
- [x] Renamed **VIP** -> **Executive Class** (`EXECUTIVE`, Rp 50.000/month; demo keys `SENSUS-DEMO-EXECUTIVE` and legacy `SENSUS-VIP-ACCESS`).
- [x] Added **Priority Class** (`PRIORITY`, **Rp 75.000 / 5 Months**; demo key `SENSUS-PRIORITY-75K`) featuring 5-month validity, Unlimited Dual AI (GPT OSS 20B & Qwen 3.8 27B), Ad-Free experience, OpenRailwayMap Signals layer, Priority Live Stream, Log Export, and Priority Admin Support.

### C. Selfhost Edition (`server/src/supabase.js`, `frontend/index.html`, `frontend/src/app.js`)
- [x] Added dedicated **Selfhost Edition** tab in the License & Pricing modal:
  - **One-Time Payment (Lifetime)**: **Rp 120.000** (`SELFHOST_LIFETIME`, demo key `SENSUS-SELFHOST-120K`).
  - **Powerful Edition**: **Rp 95.000 / Month** (`SELFHOST_POWERFUL`, demo key `SENSUS-SELFHOST-95K`).
  - **Standard Edition**: **Rp 50.000 / Month** (`SELFHOST_STANDARD`, demo key `SENSUS-SELFHOST-50K`).
  - **Lite Edition**: **Rp 25.000 / Month** (`SELFHOST_LITE`, demo key `SENSUS-SELFHOST-25K`).
- [x] Integrated 1-click GoPay (`+62 823-4206-7571`) WhatsApp order links for every Cloud Class and Selfhost Edition.

---

## 3. Verification
- `node -c frontend/src/app.js` passed.
- `node --test server/test/parser.test.js` passed **5 / 5** tests.
- Verified `GET /api/health` (`ONLINE`), `GET /api/ai/status` (`gpt-oss-20b,qwen-3.8-27b`, `freeMonthlyLimit: 12`), and `GET /api/plans` (`FREE,BUSINESS,PRIORITY,EXECUTIVE` & `SELFHOST_LIFETIME,SELFHOST_POWERFUL,SELFHOST_STANDARD,SELFHOST_LITE`).
