/**
 * REST API Endpoints for Sensus121
 * Health & Uptime Pings, WhatsApp Pairing, AI Parsing, Feeds & License Activation.
 * Copyright © Ahmad Ilham Kurniawan 2026. All rights reserved.
 */

import { Router } from 'express';
import { randomUUID } from 'crypto';
import { whatsAppService } from '../whatsapp.ts';
import {
  parseRailwayMessage,
  getAvailableAiModels,
  getSelectedAiModel,
  setSelectedAiModel,
  getAiUsageStatus,
  FREE_MONTHLY_AI_LIMIT
} from '../parser.ts';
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
} from '../supabase.ts';
import { INDONESIAN_STATIONS } from '../data/indonesianStations.ts';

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
    res.status(400).json({ error: err.message });
  }
});

apiRouter.post('/whatsapp/qr', async (req, res) => {
  const requestId = randomUUID();
  console.info(`[API-QR ${requestId}] QR request received; tier=${req.body?.tier || 'ECONOMY'}`);
  try {
    const result = await whatsAppService.requestQrCode(null, requestId);
    console.info(`[API-QR ${requestId}] completed; status=${result.status?.status || (result.alreadyConnected ? 'CONNECTED' : 'QR_READY')}`);
    res.json(result);
  } catch (err) {
    console.error(`[API-QR ${requestId}] failed:`, err);
    res.status(503).json({ error: err.message });
  }
});

apiRouter.post('/whatsapp/tier', (req, res) => {
  const expectedSecret = process.env.ADMIN_SECRET_KEY;
  if (!expectedSecret || req.body?.adminSecret !== expectedSecret) {
    return res.status(403).json({ error: 'Tier changes require an authorized administrator.' });
  }
  const { tier } = req.body;
  whatsAppService.setActiveTier(tier || 'ECONOMY');
  res.json({ success: true, status: whatsAppService.getStatus() });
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
  const tier = typeof req.query.tier === 'string' ? req.query.tier : 'FREE';
  const clientId = typeof req.query.clientId === 'string' ? req.query.clientId : 'default-free';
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
  if (result.valid && result.tier) {
    whatsAppService.setActiveTier(result.tier);
  }
  res.json(result);
});

apiRouter.post('/license/activate', async (req, res) => {
  const { licenseKey, tier, holderName, adminSecret } = req.body;
  const expectedSecret = process.env.ADMIN_SECRET_KEY;

  if (!expectedSecret || adminSecret !== expectedSecret) {
    return res.status(403).json({ error: 'Akses ditolak: Admin secret key salah.' });
  }

  const result = await activateLicense(licenseKey, tier || 'BUSINESS', holderName || 'Railfan User');
  res.json(result);
});

apiRouter.get('/license/list', async (req, res) => {
  const adminSecret = req.headers['x-admin-secret'] || req.query.adminSecret;
  const expectedSecret = process.env.ADMIN_SECRET_KEY;

  if (!expectedSecret || adminSecret !== expectedSecret) {
    return res.status(403).json({ error: 'Akses ditolak: Admin secret key salah.' });
  }

  const licenses = await listLicenses();
  res.json({ licenses });
});

apiRouter.post('/license/revoke', async (req, res) => {
  const { licenseKey, adminSecret } = req.body;
  const expectedSecret = process.env.ADMIN_SECRET_KEY;

  if (!expectedSecret || adminSecret !== expectedSecret) {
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

