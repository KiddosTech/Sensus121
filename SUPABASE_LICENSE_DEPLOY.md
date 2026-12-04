# Deploying Sensus121 License Keys to Supabase (Classes & Selfhost)

This guide explains how to deploy and manage **Cloud Class** (`BUSINESS`, `PRIORITY`, `EXECUTIVE`) and **Selfhost** (`SELFHOST_LIFETIME`, `SELFHOST_POWERFUL`, `SELFHOST_STANDARD`, `SELFHOST_LITE`) license keys in **Supabase** for production.

---

## 1. Create the Supabase Project & Tables

1. Sign in to [Supabase](https://supabase.com) and create a new project.
2. Open **SQL Editor → New Query**.
3. Copy the entire contents of `supabase/schema.sql` and click **Run**.

This creates:
- `public.sensus_licenses` (stores all Cloud Class and Selfhost license keys, expiration, and active status)
- `public.sensus_channels` (whitelisted WhatsApp channels)
- `public.sensus_logs` (parsed railway sensus logs)
- Row Level Security (RLS) policies + initial seed keys.

---

## 2. Configure Production Environment Variables

In **Supabase Dashboard → Project Settings → API**, copy:
- **Project URL** → `SUPABASE_URL`
- **service_role secret** (recommended for backend server & CLI) → `SUPABASE_SERVICE_ROLE_KEY`
- **anon public** (optional fallback) → `SUPABASE_KEY`

Set these in `server/.env` (or in **Render.com → Environment**):

```env
NODE_ENV=production
SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...
ADMIN_SECRET_KEY=replace-with-a-strong-random-secret
ALLOW_DEMO_KEYS=false
```

> **Important:** When `NODE_ENV=production` and `ALLOW_DEMO_KEYS=false`, Sensus121 strictly validates license keys against Supabase `sensus_licenses` and will not accept in-memory fallback keys.

---

## 3. Deploy License Keys to Supabase

You have **three** production ways to deploy new license keys for **Classes** and **Selfhost**:

### Option A: CLI Script (Recommended)
From the project root:

```bash
# 1. Seed all default Class & Selfhost keys
npm run license:deploy -- --seed

# 2. Generate & deploy a new Priority Class (5 months = 150 days) key
npm run license:deploy -- --tier PRIORITY --holder "Budi Santoso" --days 150

# 3. Deploy a custom Selfhost Lifetime (Rp 120.000) key
npm run license:deploy -- --key SENSUS-SH-DAOP6-001 --tier SELFHOST_LIFETIME --holder "Komunitas Daop 6"
```

Supported `--tier` values:
- Cloud Classes: `BUSINESS`, `PRIORITY`, `EXECUTIVE`
- Selfhost Editions: `SELFHOST_LIFETIME`, `SELFHOST_POWERFUL`, `SELFHOST_STANDARD`, `SELFHOST_LITE`

### Option B: Admin REST API
Send an authenticated `POST` request to your live backend:

```bash
curl -X POST https://your-sensus121-backend.onrender.com/api/license/activate \
  -H "Content-Type: application/json" \
  -d '{
    "adminSecret": "YOUR_ADMIN_SECRET_KEY",
    "licenseKey": "SENSUS-PRIO-2026-001",
    "tier": "PRIORITY",
    "holderName": "Andi Railfan"
  }'
```

To list or revoke keys:
- `GET /api/license/list` with header `x-admin-secret: YOUR_ADMIN_SECRET_KEY`
- `POST /api/license/revoke` with `{ "adminSecret": "...", "licenseKey": "..." }`

### Option C: Supabase SQL Editor
Run an `INSERT` directly in Supabase SQL Editor:

```sql
INSERT INTO public.sensus_licenses (key, tier, active, holder_name, expires_at)
VALUES (
  'SENSUS-SH-CUSTOM-01',
  'SELFHOST_LIFETIME',
  true,
  'Nama Pembeli',
  '2099-12-31T23:59:59Z'
)
ON CONFLICT (key) DO UPDATE SET
  tier = EXCLUDED.tier,
  active = true,
  holder_name = EXCLUDED.holder_name,
  expires_at = EXCLUDED.expires_at,
  updated_at = now();
```

---

## 4. Verify in Production

1. Check `/api/health` → confirm `"supabaseConnected": true`.
2. Open the Sensus121 Website (`/#license`) and verify any deployed key against `POST /api/license/verify`.
3. Click **Launch App** to open `/app.html?license=YOUR_KEY` with the tier automatically applied.
