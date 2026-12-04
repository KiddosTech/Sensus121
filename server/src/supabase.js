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
      tier: 'FREE',
      name: 'Free Class',
      priceLabel: 'Rp 0',
      billing: 'Gratis Selamanya',
      aiQuotaLabel: '12 Usage / Bulan (GPT OSS 20B / Qwen 3.8 27B)',
      features: [
        '12x AI Parsing / Bulan (Groq GPT OSS 20B & Qwen 3.8 27B)',
        'Parser Heuristik Regex Tanpa Batas',
        'Peta Live Leaflet & OpenRailwayMap',
        'Menampilkan Banner Iklan Web'
      ]
    },
    {
      tier: 'BUSINESS',
      name: 'Business Class',
      formerName: 'PRO',
      priceLabel: 'Rp 25.000',
      billing: '1 Bulan',
      aiQuotaLabel: 'Unlimited AI Parsing',
      features: [
        'Bebas Banner Iklan Web (Ad-Free)',
        'Unlimited AI Parsing (GPT OSS 20B & Qwen 3.8 27B)',
        'Filter Multi-Daop & Divre Lengkap',
        'Real-Time Socket.io Push Feed'
      ]
    },
    {
      tier: 'PRIORITY',
      name: 'Priority Class',
      badge: 'BEST VALUE • 5 BULAN',
      priceLabel: 'Rp 75.000',
      billing: '5 Bulan',
      aiQuotaLabel: 'Unlimited Priority AI (Dual Model)',
      features: [
        'Masa Aktif Panjang: 5 Bulan Penuh (Hemat!)',
        'Unlimited Priority AI (GPT OSS 20B & Qwen 3.8 27B)',
        'Bebas Banner Iklan Web (Ad-Free)',
        'Layer Sinyal & Infrastruktur OpenRailwayMap',
        'Priority Live Stream & Notifikasi Instan',
        'Ekspor Riwayat Sensus & Log Harian',
        'Dukungan Prioritas Admin WhatsApp'
      ]
    },
    {
      tier: 'EXECUTIVE',
      name: 'Executive Class',
      formerName: 'VIP',
      priceLabel: 'Rp 50.000',
      billing: '1 Bulan (atau VIP Akses)',
      aiQuotaLabel: 'Unlimited Executive AI',
      features: [
        'Semua Fitur Business & Priority Class',
        'Whitelist Saluran & Grup WhatsApp Prioritas',
        'Akses Awal Fitur Baru Sensus121 Core',
        'Lencana Eksklusif Executive Class'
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
  if (!rawTier) return 'FREE';
  const t = rawTier.trim().toUpperCase();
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
    return { valid: false, tier: 'FREE', error: 'Kode lisensi kosong.' };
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
    return { valid: false, tier: 'FREE', error: 'Lisensi tidak valid. Hubungi admin untuk aktivasi via GoPay.' };
  }

  // Fallback memory check
  const found = fallbackDB.licenses.find(l => l.key.toUpperCase() === cleanKey && l.active);
  if (found) {
    const isExpired = found.expires_at && new Date(found.expires_at) < new Date();
    if (isExpired) {
      return { valid: false, tier: 'FREE', error: 'Lisensi telah melewati batas masa berlaku.' };
    }
    const normalizedTier = normalizeTierName(found.tier);
    return {
      valid: true,
      tier: normalizedTier,
      details: { ...found, tier: normalizedTier }
    };
  }

  return { valid: false, tier: 'FREE', error: 'Lisensi tidak valid. Hubungi admin untuk aktivasi via GoPay.' };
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
