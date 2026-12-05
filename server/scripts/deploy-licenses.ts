/**
 * Sensus121 Supabase License Key Deployment CLI
 * Usage:
 *   node server/scripts/deploy-licenses.js --seed
 *   node server/scripts/deploy-licenses.js --tier PRIORITY --holder "Budi Santoso" --days 150
 *   node server/scripts/deploy-licenses.js --key SENSUS-SELFHOST-USER1 --tier SELFHOST_LIFETIME --holder "Komunitas Daop 6"
 * Copyright © Ahmad Ilham Kurniawan 2026. All rights reserved.
 */

import crypto from 'crypto';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY || SUPABASE_URL.includes('your-project')) {
  console.error('[Error] SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_KEY) must be set in server/.env');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const DEFAULT_SEED_KEYS = [
  { key: 'SENSUS-DEMO-BUSINESS', tier: 'BUSINESS', holder_name: 'Demo Business Class', days: 365 },
  { key: 'SENSUS-PRIORITY-75K', tier: 'PRIORITY', holder_name: 'Demo Priority Class (5 Months)', days: 150 },
  { key: 'SENSUS-DEMO-EXECUTIVE', tier: 'EXECUTIVE', holder_name: 'Demo Executive Class', days: 365 },
  { key: 'SENSUS-VIP-ACCESS', tier: 'EXECUTIVE', holder_name: 'Ahmad Ilham Kurniawan', days: 1825 },
  { key: 'SENSUS-SELFHOST-120K', tier: 'SELFHOST_LIFETIME', holder_name: 'Selfhost One-Time Payment', days: 36500 },
  { key: 'SENSUS-SELFHOST-95K', tier: 'SELFHOST_POWERFUL', holder_name: 'Selfhost Powerful Edition', days: 30 },
  { key: 'SENSUS-SELFHOST-50K', tier: 'SELFHOST_STANDARD', holder_name: 'Selfhost Standard Edition', days: 30 },
  { key: 'SENSUS-SELFHOST-25K', tier: 'SELFHOST_LITE', holder_name: 'Selfhost Lite Edition', days: 30 }
];

type DeployArgs = Record<string, string | boolean>;
type LicenseSeed = { key: string; tier: string; holder_name: string; days: number; contact?: string; notes?: string };

function parseArgs(argv: string[]): DeployArgs {
  const args: DeployArgs = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token.startsWith('--')) {
      const k = token.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        args[k] = true;
      } else {
        args[k] = next;
        i++;
      }
    }
  }
  return args;
}

function generateKey(tier: string): string {
  const prefix = tier.startsWith('SELFHOST') ? 'SENSUS-SH' : `SENSUS-${tier.slice(0, 4)}`;
  const rand = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `${prefix}-${rand.slice(0, 4)}-${rand.slice(4, 8)}`;
}

function defaultDaysForTier(tier: string): number {
  if (tier === 'SELFHOST_LIFETIME') return 36500;
  if (tier === 'PRIORITY') return 150;
  return 30;
}

async function upsertLicense({ key, tier, holder_name, days, contact, notes }: LicenseSeed) {
  const cleanKey = key.trim().toUpperCase();
  const cleanTier = tier.trim().toUpperCase();
  const expiresAt = new Date(Date.now() + Number(days) * 24 * 60 * 60 * 1000).toISOString();

  const { data, error } = await supabase
    .from('sensus_licenses')
    .upsert(
      {
        key: cleanKey,
        tier: cleanTier,
        active: true,
        holder_name: holder_name || 'Railfan Member',
        holder_contact: contact || null,
        notes: notes || null,
        expires_at: expiresAt,
        updated_at: new Date().toISOString()
      },
      { onConflict: 'key' }
    )
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to deploy ${cleanKey}: ${error.message}`);
  }
  return data;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));

  if (args.seed) {
    console.log(`[Supabase] Deploying ${DEFAULT_SEED_KEYS.length} Class & Selfhost license keys...`);
    for (const item of DEFAULT_SEED_KEYS) {
      const row = await upsertLicense(item);
      console.log(`  ✓ ${row.key} (${row.tier}) -> expires ${row.expires_at}`);
    }
    console.log('[Done] All seed keys deployed to Supabase.');
    return;
  }

  const tier = String(args.tier || 'BUSINESS').toUpperCase();
  const key = String(args.key || generateKey(tier));
  const days = String(args.days || defaultDaysForTier(tier));
  const row = await upsertLicense({
    key,
    tier,
    holder_name: String(args.holder || 'Railfan Member'),
    days: Number(days),
    contact: args.contact ? String(args.contact) : undefined,
    notes: args.notes ? String(args.notes) : undefined
  });

  console.log('[Deployed to Supabase]');
  console.log(`  Key:     ${row.key}`);
  console.log(`  Tier:    ${row.tier}`);
  console.log(`  Holder:  ${row.holder_name}`);
  console.log(`  Expires: ${row.expires_at}`);
}

main().catch((err) => {
  console.error('[Deploy Error]', err.message);
  if (err.message && err.message.includes('sensus_licenses')) {
    console.error('\n[Hint] Table public.sensus_licenses does not exist yet (or schema cache is stale):');
    console.error('  1. Open Supabase Dashboard -> SQL Editor -> New Query');
    console.error('  2. Paste and Run the contents of supabase/schema.sql');
    console.error('  3. Re-run: npm run license:deploy -- --seed');
  }
  process.exit(1);
});
