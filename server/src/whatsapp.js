/**
 * WhatsApp Multi-Device Automation via Baileys (@whiskeysockets/baileys)
 * Supports Pairing Code & QR Code, Auto-channel keyword filtering,
 * and automated stream ingestion for Indonesian railway intelligence.
 * Copyright © Ahmad Ilham Kurniawan 2026. All rights reserved.
 */

import makeWASocket, {
  DisconnectReason,
  useMultiFileAuthState,
  fetchLatestBaileysVersion
} from '@whiskeysockets/baileys';
import pino from 'pino';
import QRCode from 'qrcode';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { parseRailwayMessage } from './parser.js';
import { recordWhitelistedChannel, saveSensusLog } from './supabase.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const AUTH_DIR = path.resolve(__dirname, '../../baileys_auth_info');

export const DEFAULT_KEYWORDS = [
  'sensus',
  'census',
  'daop',
  'divre',
  'spoor',
  'railway',
  'kereta api',
  'ka'
];

export function getChannelLimitForTier(tier) {
  const t = (tier || 'ECONOMY').trim().toUpperCase();
  if (t === 'FREE' || t === 'ECONOMY') return 5;
  if (t === 'BUSINESS' || t === 'PRO') return 10;
  return null; // Unlimited for PRIORITY, EXECUTIVE, VIP, SELFHOST_*
}

export function normalizeWhatsAppNumber(raw) {
  if (!raw || typeof raw !== 'string') {
    throw new Error('WhatsApp number is required (e.g. 628123456789 or 08123456789).');
  }
  let digits = raw.replace(/[^0-9]/g, '');
  if (digits.startsWith('0')) {
    digits = '62' + digits.slice(1);
  }
  if (digits.length < 10 || digits.length > 15) {
    throw new Error('Invalid WhatsApp number. Use country code format (e.g. 628123456789).');
  }
  return digits;
}

class WhatsAppService {
  constructor() {
    this.sock = null;
    this.io = null;
    this.status = 'DISCONNECTED'; // DISCONNECTED | CONNECTING | QR_READY | CONNECTED
    this.qrCodeDataUrl = null;
    this.pairingCode = null;
    this.phoneNumber = process.env.PHONE_NUMBER ? normalizeWhatsAppNumber(process.env.PHONE_NUMBER) : null;
    this.activeTier = 'ECONOMY';
    this.whitelistedChannels = new Map();
    this._pairReadyResolver = null;
    this.qrLoginRequested = false;
    this.qrAuthResetAttempted = false;
    this.authRegistered = false;
    this.customKeywords = (process.env.CHANNEL_KEYWORDS || '')
      .split(',')
      .map(k => k.trim().toLowerCase())
      .filter(Boolean);

    if (this.customKeywords.length === 0) {
      this.customKeywords = [...DEFAULT_KEYWORDS];
    }
  }

  setSocketIO(ioInstance) {
    this.io = ioInstance;
  }

  getKeywords() {
    return this.customKeywords;
  }

  setKeywords(newKeywords) {
    if (Array.isArray(newKeywords)) {
      this.customKeywords = newKeywords.map(k => k.trim().toLowerCase()).filter(Boolean);
      this.broadcastStatus();
      this.scanAndFilterGroups();
    }
  }

  setActiveTier(tier) {
    this.activeTier = (tier || 'ECONOMY').trim().toUpperCase();
    this.broadcastStatus();
    if (this.status === 'CONNECTED') {
      this.scanAndFilterGroups();
    }
  }

  getStatus() {
    return {
      status: this.status,
      qrCodeDataUrl: this.qrCodeDataUrl,
      pairingCode: this.pairingCode,
      phoneNumber: this.phoneNumber,
      activeTier: this.activeTier,
      channelLimit: getChannelLimitForTier(this.activeTier),
      whitelistedCount: this.whitelistedChannels.size,
      keywords: this.customKeywords
    };
  }

  broadcastStatus() {
    if (this.io) {
      this.io.emit('whatsapp:status', this.getStatus());
    }
  }

  /**
   * Request pairing code for phone number
   */
  async requestPairingCode(phoneNumber, tier = null) {
    const cleanNumber = normalizeWhatsAppNumber(phoneNumber);
    if (tier) {
      this.activeTier = tier.trim().toUpperCase();
    }
    this.phoneNumber = cleanNumber;
    this.pairingCode = null;

    if (this.status === 'CONNECTED') {
      return {
        success: true,
        alreadyConnected: true,
        phoneNumber: cleanNumber,
        message: 'WhatsApp is already connected.'
      };
    }

    // Reset stale auth if not connected so pairing code generates cleanly
    if (this.sock) {
      try {
        this.sock.end(undefined);
      } catch {}
      this.sock = null;
    }

    const readyPromise = new Promise((resolve) => {
      this._pairReadyResolver = resolve;
      setTimeout(resolve, 6000);
    });

    await this.initSocket();
    await readyPromise;
    this._pairReadyResolver = null;

    if (!this.sock) {
      throw new Error('WhatsApp socket failed to initialize.');
    }

    if (this.sock.authState?.creds?.registered) {
      // Clear stale unregistered/corrupted creds and re-init once
      if (fs.existsSync(AUTH_DIR)) {
        fs.rmSync(AUTH_DIR, { recursive: true, force: true });
      }
      await this.initSocket();
      await new Promise((r) => setTimeout(r, 2500));
    }

    const rawCode = await this.sock.requestPairingCode(cleanNumber);
    const formattedCode = rawCode || null;
    this.pairingCode = formattedCode;
    console.log(`[WhatsApp] Pairing code generated for ${cleanNumber}: ${formattedCode}`);
    this.broadcastStatus();

    return {
      success: true,
      pairingCode: formattedCode,
      phoneNumber: cleanNumber,
      message: 'Pairing code ready. Enter it in WhatsApp -> Linked Devices -> Link with phone number.'
    };
  }

  async requestQrCode(tier = null) {
    if (tier) this.activeTier = tier.trim().toUpperCase();
    if (this.status === 'CONNECTED') return { success: true, alreadyConnected: true, status: this.getStatus() };
    if (this.status === 'QR_READY' && this.qrCodeDataUrl) {
      return { success: true, qrCodeDataUrl: this.qrCodeDataUrl, status: this.getStatus() };
    }

    this.phoneNumber = null;
    this.qrCodeDataUrl = null;
    this.pairingCode = null;
    this.qrLoginRequested = true;
    this.qrAuthResetAttempted = false;
    if (this.sock) {
      try { this.sock.end(undefined); } catch {}
      this.sock = null;
    }

    await this.initSocket();
    const deadline = Date.now() + 20000;
    while (Date.now() < deadline) {
      if (this.qrCodeDataUrl) return { success: true, qrCodeDataUrl: this.qrCodeDataUrl, status: this.getStatus() };
      if (this.status === 'CONNECTED') return { success: true, alreadyConnected: true, status: this.getStatus() };
      if (this.status === 'ERROR') break;
      await new Promise(resolve => setTimeout(resolve, 250));
    }
    throw new Error('WhatsApp QR code is not ready. Please retry in a moment.');
  }

  async initSocket() {
    try {
      if (!fs.existsSync(AUTH_DIR)) {
        fs.mkdirSync(AUTH_DIR, { recursive: true });
      }

      const { state, saveCreds } = await useMultiFileAuthState(AUTH_DIR);
      this.authRegistered = Boolean(state.creds.registered);
      const { version } = await fetchLatestBaileysVersion();

      console.log(`[WhatsApp] Initializing Baileys v${version.join('.')}...`);
      this.status = 'CONNECTING';
      this.broadcastStatus();

      this.sock = makeWASocket({
        version,
        logger: pino({ level: 'silent' }),
        printQRInTerminal: false,
        auth: state,
        browser: ['Ubuntu', 'Chrome', '20.0.04']
      });

      this.sock.ev.on('creds.update', saveCreds);

      // Connection updates (QR, connection, disconnect)
      this.sock.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect, qr } = update;

        if ((qr || connection === 'connecting') && this._pairReadyResolver) {
          this._pairReadyResolver();
          this._pairReadyResolver = null;
        }

        if (qr && !this.phoneNumber) {
          try {
            this.qrCodeDataUrl = await QRCode.toDataURL(qr);
            this.status = 'QR_READY';
            this.qrLoginRequested = false;
            console.log('[WhatsApp] New QR code generated.');
            this.broadcastStatus();
          } catch (e) {
            console.error('[WhatsApp] QR Render error:', e);
          }
        }

        if (connection === 'close') {
          const disconnectCode = lastDisconnect?.error?.output?.statusCode;
          const wasLoggedOut = disconnectCode === DisconnectReason.loggedOut;
          const shouldReconnect = !wasLoggedOut;
          console.log(
            `[WhatsApp] Connection closed. Reason: ${lastDisconnect?.error?.message}. Code: ${disconnectCode ?? 'unknown'}. Reconnecting: ${shouldReconnect}`
          );

          if (wasLoggedOut && this.qrLoginRequested && this.authRegistered && !this.qrAuthResetAttempted) {
            console.warn('[WhatsApp] Stored session is logged out; clearing stale auth and retrying QR login once.');
            this.qrAuthResetAttempted = true;
            this.authRegistered = false;
            this.sock = null;
            if (fs.existsSync(AUTH_DIR)) fs.rmSync(AUTH_DIR, { recursive: true, force: true });
            this.status = 'CONNECTING';
            this.broadcastStatus();
            setTimeout(() => this.initSocket(), 250);
            return;
          }

          this.status = 'DISCONNECTED';
          this.qrCodeDataUrl = null;
          this.pairingCode = null;
          this.broadcastStatus();

          if (shouldReconnect) {
            setTimeout(() => this.initSocket(), 5000);
          }
        } else if (connection === 'open') {
          console.log('[WhatsApp] Successfully connected to WhatsApp Web multi-device!');
          this.status = 'CONNECTED';
          this.authRegistered = true;
          this.qrLoginRequested = false;
          this.qrCodeDataUrl = null;
          this.pairingCode = null;
          this.broadcastStatus();

          // Execute channel auto-filtering upon pairing
          await this.scanAndFilterGroups();
        }
      });

      // Message listening & real-time parsing
      this.sock.ev.on('messages.upsert', async ({ messages, type }) => {
        for (const msg of messages) {
          if (!msg.message) continue;
          await this.handleIncomingMessage(msg);
        }
      });

      // Groups update listening
      this.sock.ev.on('groups.update', async () => {
        await this.scanAndFilterGroups();
      });
    } catch (err) {
      console.error('[WhatsApp] Initialization error:', err);
      this.status = 'ERROR';
      this.broadcastStatus();
    }
  }

  /**
   * Scan subscribed channels/groups and whitelist ones containing railway keywords
   */
  async scanAndFilterGroups() {
    if (!this.sock || this.status !== 'CONNECTED') return;

    try {
      console.log('[WhatsApp] Scanning subscribed channels and groups for railway keywords...');
      const groupData = await this.sock.groupFetchAllParticipating();
      const groups = Object.values(groupData);
      const maxChannels = getChannelLimitForTier(this.activeTier);

      this.whitelistedChannels.clear();
      for (const group of groups) {
        if (maxChannels !== null && this.whitelistedChannels.size >= maxChannels) {
          console.log(`[WhatsApp] Channel limit (${maxChannels}) reached for tier ${this.activeTier}.`);
          break;
        }
        const groupName = (group.subject || '').toLowerCase();
        const groupDesc = (group.desc || '').toLowerCase();
        const combined = `${groupName} ${groupDesc}`;

        const matched = this.customKeywords.filter(k => combined.includes(k));
        if (matched.length > 0) {
          console.log(
            `[WhatsApp] Whitelisted Channel: "${group.subject}" [${group.id}] Matched: ${matched.join(', ')}`
          );
          this.whitelistedChannels.set(group.id, {
            id: group.id,
            subject: group.subject,
            matchedKeywords: matched
          });
          await recordWhitelistedChannel(group.id, group.subject, matched);
        }
      }

      console.log(`[WhatsApp] Total whitelisted railway channels: ${this.whitelistedChannels.size}`);
      this.broadcastStatus();
    } catch (err) {
      console.warn('[WhatsApp] Failed to scan groups:', err.message);
    }
  }

  /**
   * Handle incoming WhatsApp message
   */
  async handleIncomingMessage(msg) {
    const from = msg.key.remoteJid;
    const isGroup = from.endsWith('@g.us');
    const isNewsletter = from.endsWith('@newsletter');

    // Extract text from conversation or extendedTextMessage
    const text =
      msg.message.conversation ||
      msg.message.extendedTextMessage?.text ||
      msg.message.imageMessage?.caption ||
      '';

    if (!text || text.length < 5) return;

    // Check if message is from a whitelisted channel or directly contains sensus keywords
    const lowerText = text.toLowerCase();
    const hasSensusKeywords = this.customKeywords.some(k => lowerText.includes(k));
    const isWhitelisted = this.whitelistedChannels.has(from);

    if (isGroup || isNewsletter) {
      if (!isWhitelisted && !hasSensusKeywords) {
        return; // Filter out non-railway messages
      }
    }

    console.log(`[WhatsApp] Ingesting message from [${from}]: "${text.substring(0, 80)}..."`);

    // Parse the message using AI / Heuristic engine
    const parsed = await parseRailwayMessage(text);
    if (parsed) {
      const feedItem = {
        id: msg.key.id || `msg-${Date.now()}`,
        source: isGroup ? 'WhatsApp Group' : isNewsletter ? 'WhatsApp Channel' : 'WhatsApp Direct',
        sender: msg.pushName || 'Anon Railfan',
        timestamp: new Date().toISOString(),
        rawText: text,
        ...parsed
      };

      console.log(`[Sensus121] Extracted: ${feedItem.train_no} (${feedItem.loco_no}) @ ${feedItem.station_name}`);

      // Save to Supabase / local DB
      await saveSensusLog(feedItem);

      // Broadcast to connected PWA WebSockets in real time
      if (this.io) {
        this.io.emit('sensus:feed', feedItem);
      }
    }
  }

  async logout() {
    try {
      if (this.sock) {
        await this.sock.logout();
      }
      this.sock = null;
      this.status = 'DISCONNECTED';
      this.qrCodeDataUrl = null;
      this.pairingCode = null;
      if (fs.existsSync(AUTH_DIR)) {
        fs.rmSync(AUTH_DIR, { recursive: true, force: true });
      }
      this.broadcastStatus();
      return { success: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }
}

export const whatsAppService = new WhatsAppService();
