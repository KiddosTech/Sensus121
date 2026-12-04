/**
 * REST API Endpoints for Sensus121
 * Health & Uptime Pings, WhatsApp Pairing, AI Parsing, Feeds & License Activation.
 * Copyright © Ahmad Ilham Kurniawan 2026. All rights reserved.
 */

import { Router } from 'express';
import { whatsAppService } from '../whatsapp.js';
import {
  parseRailwayMessage,
  getAvailableAiModels,
  getSelectedAiModel,
  setSelectedAiModel,
  getAiUsageStatus,
  FREE_MONTHLY_AI_LIMIT
} from '../parser.js';
import {
  PLAN_CATALOG,
  isSupabaseConnected,
  verifyLicense,
  activateLicense,
  listLicenses,
  revokeLicense,
  getWhitelistedChannels,
  getRecentSensusLogs,
  saveSensusLog
} from '../supabase.js';
import { INDONESIAN_STATIONS } from '../data/indonesianStations.js';

export const apiRouter = Router();

// Health check endpoint for Render.com and external uptime monitors
apiRouter.get('/health', (req, res) => {
  res.json({
    status: 'ONLINE',
    service: 'Sensus121 Core Engine',
    supabaseConnected: isSupabaseConnected(),
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

apiRouter.get('/ping', (req, res) => {
  res.send('PONG - Sensus121 Active');
});

// WhatsApp Control & Status
apiRouter.get('/whatsapp/status', (req, res) => {
  res.json(whatsAppService.getStatus());
});

apiRouter.post('/whatsapp/pair', async (req, res) => {
  const { phoneNumber } = req.body;
  if (!phoneNumber) {
    return res.status(400).json({ error: 'Nomor telepon wajib diisi (contoh: 628123456789).' });
  }
  try {
    const result = await whatsAppService.requestPairingCode(phoneNumber);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

apiRouter.post('/whatsapp/reconnect', async (req, res) => {
  whatsAppService.initSocket();
  res.json({ success: true, message: 'Menghubungkan ulang WhatsApp...' });
});

apiRouter.post('/whatsapp/logout', async (req, res) => {
  const result = await whatsAppService.logout();
  res.json(result);
});

apiRouter.get('/whatsapp/keywords', (req, res) => {
  res.json({ keywords: whatsAppService.getKeywords() });
});

apiRouter.post('/whatsapp/keywords', (req, res) => {
  const { keywords } = req.body;
  if (!Array.isArray(keywords)) {
    return res.status(400).json({ error: 'Keywords harus berupa array string.' });
  }
  whatsAppService.setKeywords(keywords);
  res.json({ success: true, keywords: whatsAppService.getKeywords() });
});

// Plans & Pricing Catalog (Cloud Classes & Selfhost Editions)
apiRouter.get('/plans', (req, res) => {
  res.json(PLAN_CATALOG);
});

// AI Model & Monthly Free-Tier Quota Status (12 Usage/Month for Free)
apiRouter.get('/ai/status', (req, res) => {
  const tier = req.query.tier || 'FREE';
  const clientId = req.query.clientId || 'default-free';
  res.json({
    models: getAvailableAiModels(),
    selectedModel: getSelectedAiModel(),
    freeMonthlyLimit: FREE_MONTHLY_AI_LIMIT,
    usage: getAiUsageStatus(clientId, tier)
  });
});

apiRouter.post('/ai/model', (req, res) => {
  const { modelKey } = req.body;
  try {
    const model = setSelectedAiModel(modelKey);
    res.json({ success: true, selectedModel: model });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// License Activation System
apiRouter.post('/license/verify', async (req, res) => {
  const { licenseKey } = req.body;
  const result = await verifyLicense(licenseKey);
  res.json(result);
});

apiRouter.post('/license/activate', async (req, res) => {
  const { licenseKey, tier, holderName, adminSecret } = req.body;
  const expectedSecret = process.env.ADMIN_SECRET_KEY || 'sensus121-super-secret-admin-key';

  if (adminSecret !== expectedSecret) {
    return res.status(403).json({ error: 'Akses ditolak: Admin secret key salah.' });
  }

  const result = await activateLicense(licenseKey, tier || 'BUSINESS', holderName || 'Railfan User');
  res.json(result);
});

apiRouter.get('/license/list', async (req, res) => {
  const adminSecret = req.headers['x-admin-secret'] || req.query.adminSecret;
  const expectedSecret = process.env.ADMIN_SECRET_KEY || 'sensus121-super-secret-admin-key';

  if (adminSecret !== expectedSecret) {
    return res.status(403).json({ error: 'Akses ditolak: Admin secret key salah.' });
  }

  const licenses = await listLicenses();
  res.json({ licenses });
});

apiRouter.post('/license/revoke', async (req, res) => {
  const { licenseKey, adminSecret } = req.body;
  const expectedSecret = process.env.ADMIN_SECRET_KEY || 'sensus121-super-secret-admin-key';

  if (adminSecret !== expectedSecret) {
    return res.status(403).json({ error: 'Akses ditolak: Admin secret key salah.' });
  }

  const result = await revokeLicense(licenseKey);
  res.json(result);
});

// Feeds & Channels
apiRouter.get('/feeds', async (req, res) => {
  const logs = await getRecentSensusLogs(100);
  res.json(logs);
});

apiRouter.get('/channels', async (req, res) => {
  const channels = await getWhitelistedChannels();
  res.json(channels);
});

// Stations Geo Data
apiRouter.get('/stations', (req, res) => {
  res.json(INDONESIAN_STATIONS);
});

// Ingest / Test message endpoint (Simulates WhatsApp stream for verification)
apiRouter.post('/test-feed', async (req, res) => {
  const { text, sender, tier, clientId, modelKey } = req.body;
  if (!text) return res.status(400).json({ error: 'Teks pesan kosong.' });

  const parsed = await parseRailwayMessage(text, {
    tier: tier || 'FREE',
    clientKey: clientId || 'default-free',
    modelKey: modelKey || null
  });
  const feedItem = {
    id: `test-${Date.now()}`,
    source: 'Simulasi Sensus Web',
    sender: sender || 'Test Railfan',
    timestamp: new Date().toISOString(),
    rawText: text,
    ...parsed
  };

  await saveSensusLog(feedItem);

  if (whatsAppService.io) {
    whatsAppService.io.emit('sensus:feed', feedItem);
  }

  res.json({ success: true, feed: feedItem, aiUsage: parsed?.ai_usage });
});
