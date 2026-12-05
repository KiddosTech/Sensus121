/**
 * Supabase Integration Layer (PostgreSQL)
 * Manages License Keys, Cloud Class Tiers (Free / Business Class / Priority Class / Executive Class),
 * Selfhost Editions (120K Lifetime, 95K Powerful, 50K Standard, 25K Lite),
 * and Whitelisted WhatsApp Channels.
 * Includes local fallback storage when credentials are not yet configured.
 * Copyright © Ahmad Ilham Kurniawan 2026. All rights reserved.
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY;
const ALLOW_DEMO_KEYS = process.env.ALLOW_DEMO_KEYS === 'true' || process.env.NODE_ENV !== 'production';

let supabase = null;
let isConnected = false;

export function isSupabaseConnected() {
  return Boolean(isConnected && supabase);
}

export const PLAN_CATALOG = {
  cloud: [
    {
      tier: 'ECONOMY',
      name: 'Economy Class',
      formerName: 'FREE',
      priceLabel: 'Rp 0',
      billing: 'Free Forever',
      channelLimit: 5,
      aiQuotaLabel: '12 Usage / Month (GPT OSS 20B / Qwen 3.8 27B)',
      features: [
        'Up to 5 Whitelisted WhatsApp Channels',
        '12x AI Parsing / Month (Groq GPT OSS 20B & Qwen 3.8 27B)',
        'Unlimited Heuristic Regex Parser',
        'Live Leaflet & OpenRailwayMap Radar',
        'Includes Web Ad Banner'
      ]
    },
    {
      tier: 'BUSINESS',
      name: 'Business Class',
      formerName: 'PRO',
      priceLabel: 'Rp 25.000',
      billing: '1 Month',
      channelLimit: 10,
      aiQuotaLabel: 'Unlimited AI Parsing',
      features: [
        'Up to 10 Whitelisted WhatsApp Channels',
        'Ad-Free Experience (No Web Banners)',
        'Unlimited AI Parsing (GPT OSS 20B & Qwen 3.8 27B)',
        'Full Multi-Daop & Divre Filtering + Custom Keywords',
        'Real-Time Socket.io Push Feed & Arrival Telemetry'
      ]
    },
    {
      tier: 'PRIORITY',
      name: 'Priority Class',
      badge: 'BEST VALUE • 5 MONTHS',
      priceLabel: 'Rp 75.000',
      billing: '5 Months',
      channelLimit: null,
      aiQuotaLabel: 'Unlimited Priority AI (Dual Model)',
      features: [
        'Unlimited WhatsApp Channels & Groups',
        '5 Full Months Validity (Best Value)',
        'Unlimited Priority Dual AI (GPT OSS 20B & Qwen 3.8 27B)',
        'Ad-Free Experience + OpenRailwayMap Signals Layer',
        'Multi-Station Watchlist & Instant Delay Alerts',
        'Sensus History Export (CSV/JSON) & Priority WA Support'
      ]
    },
    {
      tier: 'EXECUTIVE',
      name: 'Executive Class',
      formerName: 'VIP',
      priceLabel: 'Rp 50.000',
      billing: '1 Month',
      channelLimit: null,
      aiQuotaLabel: 'Unlimited Executive AI',
      features: [
        'Unlimited WhatsApp Channels & Priority Auto-Discovery',
        'All Business & Priority Class Features',
        'Priority WhatsApp Group & Channel Whitelist',
        'Custom Webhook & Automated Log Export',
        'Early Access to New Sensus121 Core Features',
        'Exclusive Executive Class Badge'
      ]
    }
  ],
  selfhost: [
    {
      tier: 'SELFHOST_LIFETIME',
      name: 'Selfhost One-Time Payment',
      priceLabel: 'Rp 120.000',
      billing: 'Sekali Bayar (Lifetime)',
      features: [
        'Lisensi Selfhost Permanen (1x Bayar)',
        'Full Source Bundle Backend + PWA Frontend',
        'Gunakan API Key Groq & Supabase Sendiri',
        'Unlimited Saluran, User & AI Usage'
      ]
    },
    {
      tier: 'SELFHOST_POWERFUL',
      name: 'Selfhost Powerful Edition',
      priceLabel: 'Rp 95.000',
      billing: 'per Bulan',
      features: [
        'Multi-Session Baileys WhatsApp Engine',
        'Dual Groq AI (GPT OSS 20B & Qwen 3.8 27B) High Throughput',
        'Auto-Sync Supabase & Priority Patch Updates',
        'Cocok untuk Komunitas Besar / Multi-Daop'
      ]
    },
    {
      tier: 'SELFHOST_STANDARD',
      name: 'Selfhost Standard Edition',
      priceLabel: 'Rp 50.000',
      billing: 'per Bulan',
      features: [
        'Single-Session Baileys WhatsApp Engine',
        'Groq AI Parser (GPT OSS 20B / Qwen 3.8 27B)',
        'Custom Channel Keywords & Domain Sendiri',
        'Update Rutin Bulanan'
      ]
    },
    {
      tier: 'SELFHOST_LITE',
      name: 'Selfhost Lite Edition',
      priceLabel: 'Rp 25.000',
      billing: 'per Bulan',
      features: [
        'Server Ringan untuk VPS / Render Free Tier',
        'Heuristic Parser + Dukungan Groq AI',
        'Cocok untuk Server Pribadi Railfan'
      ]
    }
  ]
};

export function normalizeTierName(rawTier) {
  if (!rawTier) return 'ECONOMY';
  const t = rawTier.trim().toUpperCase();
  if (t === 'FREE') return 'ECONOMY';
  if (t === 'PRO') return 'BUSINESS';
  if (t === 'VIP') return 'EXECUTIVE';
  return t;
}

// In-memory fallback database for local dev / sandbox mode
const fallbackDB = {
  licenses: [
    {
      key: 'SENSUS-DEMO-BUSINESS',
      tier: 'BUSINESS',
      active: true,
      holder_name: 'Demo Business Class',
      expires_at: '2027-12-31T23:59:59Z',
      created_at: new Date().toISOString()
    },
    {
      key: 'SENSUS-DEMO-PRO',
      tier: 'BUSINESS',
      active: true,
      holder_name: 'Demo Business Class (Legacy Pro)',
      expires_at: '2027-12-31T23:59:59Z',
      created_at: new Date().toISOString()
    },
    {
      key: 'SENSUS-PRIORITY-75K',
      tier: 'PRIORITY',
      active: true,
      holder_name: 'Demo Priority Class (5 Months)',
      expires_at: '2027-12-31T23:59:59Z',
      created_at: new Date().toISOString()
    },
    {
      key: 'SENSUS-DEMO-EXECUTIVE',
      tier: 'EXECUTIVE',
      active: true,
      holder_name: 'Demo Executive Class',
      expires_at: '2030-12-31T23:59:59Z',
      created_at: new Date().toISOString()
    },
    {
      key: 'SENSUS-VIP-ACCESS',
      tier: 'EXECUTIVE',
      active: true,
      holder_name: 'Ahmad Ilham Kurniawan (Executive)',
      expires_at: '2030-12-31T23:59:59Z',
      created_at: new Date().toISOString()
    },
    {
      key: 'SENSUS-SELFHOST-120K',
      tier: 'SELFHOST_LIFETIME',
      active: true,
      holder_name: 'Selfhost One-Time Payment',
      expires_at: '2099-12-31T23:59:59Z',
      created_at: new Date().toISOString()
    },
    {
      key: 'SENSUS-SELFHOST-95K',
      tier: 'SELFHOST_POWERFUL',
      active: true,
      holder_name: 'Selfhost Powerful Edition',
      expires_at: '2027-12-31T23:59:59Z',
      created_at: new Date().toISOString()
    },
    {
      key: 'SENSUS-SELFHOST-50K',
      tier: 'SELFHOST_STANDARD',
      active: true,
      holder_name: 'Selfhost Standard Edition',
      expires_at: '2027-12-31T23:59:59Z',
      created_at: new Date().toISOString()
    },
    {
      key: 'SENSUS-SELFHOST-25K',
      tier: 'SELFHOST_LITE',
      active: true,
      holder_name: 'Selfhost Lite Edition',
      expires_at: '2027-12-31T23:59:59Z',
      created_at: new Date().toISOString()
    }
  ],
  channels: [],
  logs: []
};

if (SUPABASE_URL && SUPABASE_KEY && !SUPABASE_URL.includes('your-project')) {
  try {
    supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
    isConnected = true;
    console.log('[Supabase] Initialized client connected to:', SUPABASE_URL);
  } catch (err) {
    console.warn('[Supabase] Client init failed, using local storage fallback:', err.message);
  }
} else {
  console.log('[Supabase] No production credentials provided. Using active local in-memory fallback store.');
}

/**
 * Validate and verify license key
 * @param {string} licenseKey
 * @returns {Promise<{valid: boolean, tier: string, details?: object, error?: string}>}
 */
export async function verifyLicense(licenseKey) {
  if (!licenseKey || typeof licenseKey !== 'string') {
    return { valid: false, tier: 'ECONOMY', error: 'Kode lisensi kosong.' };
  }

  const cleanKey = licenseKey.trim().toUpperCase();

  if (isConnected && supabase) {
    try {
      const { data, error } = await supabase
        .from('sensus_licenses')
        .select('*')
        .eq('key', cleanKey)
        .eq('active', true)
        .single();

      if (error || !data) {
        if (!ALLOW_DEMO_KEYS) {
          return { valid: false, tier: 'FREE', error: 'Lisensi tidak ditemukan atau telah kedaluwarsa.' };
        }
      } else {
        const isExpired = data.expires_at && new Date(data.expires_at) < new Date();
        if (isExpired) {
          return { valid: false, tier: 'FREE', error: 'Lisensi telah melewati batas masa berlaku.' };
        }

        const normalizedTier = normalizeTierName(data.tier || 'BUSINESS');
        return {
          valid: true,
          tier: normalizedTier,
          details: {
            key: data.key,
            holder_name: data.holder_name,
            expires_at: data.expires_at,
            tier: normalizedTier
          }
        };
      }
    } catch (err) {
      console.error('[Supabase] Error verifying license in DB:', err);
    }
  }

  if (isConnected && !ALLOW_DEMO_KEYS) {
    return { valid: false, tier: 'ECONOMY', error: 'Lisensi tidak valid. Hubungi admin untuk aktivasi via GoPay.' };
  }

  // Fallback memory check
  const found = fallbackDB.licenses.find(l => l.key.toUpperCase() === cleanKey && l.active);
  if (found) {
    const isExpired = found.expires_at && new Date(found.expires_at) < new Date();
    if (isExpired) {
      return { valid: false, tier: 'ECONOMY', error: 'Lisensi telah melewati batas masa berlaku.' };
    }
    const normalizedTier = normalizeTierName(found.tier);
    return {
      valid: true,
      tier: normalizedTier,
      details: { ...found, tier: normalizedTier }
    };
  }

  return { valid: false, tier: 'ECONOMY', error: 'Lisensi tidak valid. Hubungi admin untuk aktivasi via GoPay.' };
}

/**
 * Activate or Register new license (Admin / Payment Confirmation)
 */
export async function activateLicense(licenseKey, tier = 'BUSINESS', holderName = 'Railfan Member') {
  const cleanKey = licenseKey.trim().toUpperCase();
  const normalizedTier = normalizeTierName(tier);
  const days = normalizedTier === 'PRIORITY' ? 150 : normalizedTier === 'SELFHOST_LIFETIME' ? 36500 : 365;
  const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

  if (isConnected && supabase) {
    try {
      const { data, error } = await supabase
        .from('sensus_licenses')
        .upsert(
          {
            key: cleanKey,
            tier: normalizedTier,
            active: true,
            holder_name: holderName,
            expires_at: expiresAt,
            updated_at: new Date().toISOString()
          },
          { onConflict: 'key' }
        )
        .select()
        .single();

      if (!error) return { success: true, license: data };
    } catch (err) {
      console.error('[Supabase] Activate error:', err);
    }
  }

  // Fallback
  const existingIdx = fallbackDB.licenses.findIndex(l => l.key === cleanKey);
  const record = {
    key: cleanKey,
    tier: normalizedTier,
    active: true,
    holder_name: holderName,
    expires_at: expiresAt,
    created_at: new Date().toISOString()
  };

  if (existingIdx >= 0) {
    fallbackDB.licenses[existingIdx] = record;
  } else {
    fallbackDB.licenses.push(record);
  }

  return { success: true, license: record };
}

/**
 * List all licenses (Admin)
 */
export async function listLicenses() {
  if (isConnected && supabase) {
    try {
      const { data, error } = await supabase
        .from('sensus_licenses')
        .select('key, tier, active, holder_name, expires_at, created_at')
        .order('created_at', { ascending: false });
      if (!error && data) return data;
    } catch (err) {
      console.error('[Supabase] List licenses error:', err);
    }
  }
  return fallbackDB.licenses;
}

/**
 * Revoke / deactivate a license key (Admin)
 */
export async function revokeLicense(licenseKey) {
  if (!licenseKey || typeof licenseKey !== 'string') {
    return { success: false, error: 'Kode lisensi wajib diisi.' };
  }
  const cleanKey = licenseKey.trim().toUpperCase();

  if (isConnected && supabase) {
    try {
      const { data, error } = await supabase
        .from('sensus_licenses')
        .update({ active: false, updated_at: new Date().toISOString() })
        .eq('key', cleanKey)
        .select()
        .single();
      if (!error && data) return { success: true, license: data };
    } catch (err) {
      console.error('[Supabase] Revoke error:', err);
    }
  }

  const found = fallbackDB.licenses.find((l) => l.key.toUpperCase() === cleanKey);
  if (found) {
    found.active = false;
    return { success: true, license: found };
  }
  return { success: false, error: 'Lisensi tidak ditemukan.' };
}

/**
 * Record whitelisted channel
 */
export async function recordWhitelistedChannel(jid, name, matchedKeywords = []) {
  const item = {
    jid,
    name: name || 'Grup/Saluran WA',
    keywords: matchedKeywords.join(', '),
    updated_at: new Date().toISOString()
  };

  if (isConnected && supabase) {
    try {
      await supabase.from('sensus_channels').upsert(item, { onConflict: 'jid' });
    } catch (err) {
      // quiet catch
    }
  }

  const idx = fallbackDB.channels.findIndex(c => c.jid === jid);
  if (idx >= 0) {
    fallbackDB.channels[idx] = item;
  } else {
    fallbackDB.channels.push(item);
  }
}

/**
 * Get all whitelisted channels
 */
export async function getWhitelistedChannels() {
  if (isConnected && supabase) {
    try {
      const { data } = await supabase.from('sensus_channels').select('*');
      if (data) return data;
    } catch (err) {}
  }
  return fallbackDB.channels;
}

/**
 * Save parsed train sensus log
 */
export async function saveSensusLog(entry) {
  if (isConnected && supabase) {
    try {
      await supabase.from('sensus_logs').insert([entry]);
    } catch (err) {}
  }
  fallbackDB.logs.unshift(entry);
  if (fallbackDB.logs.length > 500) fallbackDB.logs.pop();
}

/**
 * Get recent sensus logs
 */
export async function getRecentSensusLogs(limit = 50) {
  if (isConnected && supabase) {
    try {
      const { data } = await supabase
        .from('sensus_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(limit);
      if (data) return data;
    } catch (err) {}
  }
  return fallbackDB.logs.slice(0, limit);
}
