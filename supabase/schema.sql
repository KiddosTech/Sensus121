-- ============================================================================
-- Sensus121 Production Supabase Schema (PostgreSQL)
-- Tables: sensus_licenses, sensus_channels, sensus_logs
-- Run this in Supabase Dashboard -> SQL Editor -> New Query
-- Copyright (c) Ahmad Ilham Kurniawan 2026. All rights reserved.
-- ============================================================================

-- 1. License Keys Table (Cloud Classes & Selfhost Editions)
CREATE TABLE IF NOT EXISTS public.sensus_licenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT UNIQUE NOT NULL,
  tier TEXT NOT NULL CHECK (
    tier IN (
      'FREE',
      'ECONOMY',
      'BUSINESS',
      'PRIORITY',
      'EXECUTIVE',
      'SELFHOST_LIFETIME',
      'SELFHOST_POWERFUL',
      'SELFHOST_STANDARD',
      'SELFHOST_LITE'
    )
  ),
  active BOOLEAN NOT NULL DEFAULT true,
  holder_name TEXT NOT NULL DEFAULT 'Railfan Member',
  holder_contact TEXT,
  notes TEXT,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_sensus_licenses_key ON public.sensus_licenses (key);
CREATE INDEX IF NOT EXISTS idx_sensus_licenses_tier ON public.sensus_licenses (tier);

-- 2. Whitelisted WhatsApp Channels Table
CREATE TABLE IF NOT EXISTS public.sensus_channels (
  jid TEXT PRIMARY KEY,
  name TEXT,
  keywords TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Parsed Sensus Logs Table
CREATE TABLE IF NOT EXISTS public.sensus_logs (
  id BIGSERIAL PRIMARY KEY,
  train_no TEXT,
  locomotive TEXT,
  station TEXT,
  daop TEXT,
  raw_text TEXT,
  sender TEXT,
  source TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_sensus_logs_created_at ON public.sensus_logs (created_at DESC);

-- 4. Row Level Security (RLS)
ALTER TABLE public.sensus_licenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sensus_channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sensus_logs ENABLE ROW LEVEL SECURITY;

-- Allow backend service_role full access (service_role bypasses RLS by default in Supabase).
-- If using anon key on the backend, allow read-only verification on active licenses:
DROP POLICY IF EXISTS "Allow read active licenses" ON public.sensus_licenses;
CREATE POLICY "Allow read active licenses"
  ON public.sensus_licenses
  FOR SELECT
  USING (active = true);

-- 5. Seed Initial Cloud Class & Selfhost License Keys
INSERT INTO public.sensus_licenses (key, tier, active, holder_name, expires_at, notes)
VALUES
  ('SENSUS-DEMO-BUSINESS', 'BUSINESS', true, 'Demo Business Class', '2027-12-31T23:59:59Z', 'Cloud Business Class (1 Month)'),
  ('SENSUS-DEMO-PRO', 'BUSINESS', true, 'Demo Business Class (Legacy)', '2027-12-31T23:59:59Z', 'Legacy PRO mapped to BUSINESS'),
  ('SENSUS-PRIORITY-75K', 'PRIORITY', true, 'Demo Priority Class (5 Months)', '2027-12-31T23:59:59Z', 'Cloud Priority Class (5 Months)'),
  ('SENSUS-DEMO-EXECUTIVE', 'EXECUTIVE', true, 'Demo Executive Class', '2030-12-31T23:59:59Z', 'Cloud Executive Class'),
  ('SENSUS-VIP-ACCESS', 'EXECUTIVE', true, 'Ahmad Ilham Kurniawan (Executive)', '2030-12-31T23:59:59Z', 'Founder Executive Key'),
  ('SENSUS-SELFHOST-120K', 'SELFHOST_LIFETIME', true, 'Selfhost One-Time Payment', '2099-12-31T23:59:59Z', 'Selfhost Lifetime License'),
  ('SENSUS-SELFHOST-95K', 'SELFHOST_POWERFUL', true, 'Selfhost Powerful Edition', '2027-12-31T23:59:59Z', 'Selfhost Powerful Monthly'),
  ('SENSUS-SELFHOST-50K', 'SELFHOST_STANDARD', true, 'Selfhost Standard Edition', '2027-12-31T23:59:59Z', 'Selfhost Standard Monthly'),
  ('SENSUS-SELFHOST-25K', 'SELFHOST_LITE', true, 'Selfhost Lite Edition', '2027-12-31T23:59:59Z', 'Selfhost Lite Monthly')
ON CONFLICT (key) DO UPDATE SET
  tier = EXCLUDED.tier,
  active = EXCLUDED.active,
  holder_name = EXCLUDED.holder_name,
  expires_at = EXCLUDED.expires_at,
  updated_at = now();

-- 6. Reload PostgREST schema cache so API/CLI sees the tables immediately
NOTIFY pgrst, 'reload schema';
