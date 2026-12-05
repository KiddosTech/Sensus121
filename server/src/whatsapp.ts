/**
 * WhatsApp Multi-Device Automation via Baileys (@whiskeysockets/baileys)
 * Supports Pairing Code & QR Code, Auto-channel keyword filtering,
 * and automated stream ingestion for Indonesian railway intelligence.
 * Copyright © Ahmad Ilham Kurniawan 2026. All rights reserved.
 */

import makeWASocket, {
  Browsers,
  DisconnectReason,
  normalizeMessageContent,
  useMultiFileAuthState,
  fetchLatestBaileysVersion
} from '@whiskeysockets/baileys';
import pino from 'pino';
import QRCode from 'qrcode';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { parseRailwayMessage } from './parser.ts';
import { recordWhitelistedChannel, saveSensusLog } from './supabase.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const AUTH_DIR = path.resolve(__dirname, '../../baileys_auth_info');

type SensusTier = 'ECONOMY' | 'BUSINESS' | 'EXECUTIVE' | 'PRIORITY' | string;
type WhatsAppStatus = 'DISCONNECTED' | 'CONNECTING' | 'QR_READY' | 'CONNECTED' | 'ERROR';
type QrLoginResult = {
  success: boolean;
  alreadyConnected?: boolean;
  qrCodeDataUrl?: string;
  status?: ReturnType<WhatsAppService['getStatus']>;
};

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

export function getChannelLimitForTier(tier: SensusTier | null | undefined): number | null {
  const t = (tier || 'ECONOMY').trim().toUpperCase();
  if (t === 'FREE' || t === 'ECONOMY') return 5;
  if (t === 'BUSINESS' || t === 'PRO') return 10;
  return null; // Unlimited for PRIORITY, EXECUTIVE, VIP, SELFHOST_*
}

export function normalizeWhatsAppNumber(raw: string): string {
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
  sock: ReturnType<typeof makeWASocket> | null;
  io: any;
  status: WhatsAppStatus;
  qrCodeDataUrl: string | null;
  pairingCode: string | null;
  phoneNumber: string | null;
  activeTier: string;
  whitelistedChannels: Map<string, any>;
  _pairReadyResolver: ((value?: unknown) => void) | null;
  qrLoginRequested: boolean;
  qrAuthResetAttempted: boolean;
  authRegistered: boolean;
  qrResetAttempted: boolean;
  initPromise: Promise<void> | null;
  qrRequestPromise: Promise<QrLoginResult> | null;
  connectionAttempt: number;
  traceId: string | null;
  customKeywords: string[];

  constructor() {
    this.sock = null;
    this.io = null;
    this.status = 'DISCONNECTED';
    this.qrCodeDataUrl = null;
    this.pairingCode = null;
    this.phoneNumber = process.env.PHONE_NUMBER ? normalizeWhatsAppNumber(process.env.PHONE_NUMBER) : null;
    this.activeTier = 'ECONOMY';
    this.whitelistedChannels = new Map();
    this._pairReadyResolver = null;
    this.qrLoginRequested = false;
    this.qrAuthResetAttempted = false;
    this.authRegistered = false;
    this.qrResetAttempted = false;
    this.initPromise = null;
    this.qrRequestPromise = null;
    this.connectionAttempt = 0;
    this.traceId = null;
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

  requestQrCode(tier: SensusTier | null = null, traceId: string | null = null): Promise<QrLoginResult> {
    if (this.qrRequestPromise) {
      console.info(`[WhatsApp ${traceId || 'qr'}] joining active QR request; activeTrace=${this.traceId}`);
      return this.qrRequestPromise;
    }
    this.qrRequestPromise = this._requestQrCode(tier, traceId).finally(() => {
      this.qrRequestPromise = null;
    });
    return this.qrRequestPromise;
  }

  private async _requestQrCode(tier: SensusTier | null, traceId: string | null): Promise<QrLoginResult> {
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
    this.qrResetAttempted = false;
    this.traceId = traceId || `qr-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    console.info(`[WhatsApp ${this.traceId}] QR flow started; status=${this.status}; authRegistered=${this.authRegistered}`);
    if (!this.sock || this.status === 'DISCONNECTED' || this.status === 'ERROR') await this.initSocket();
    const deadline = Date.now() + 30000;
    while (Date.now() < deadline) {
      if (this.qrCodeDataUrl) return { success: true, qrCodeDataUrl: this.qrCodeDataUrl, status: this.getStatus() };
      if ((this.status as WhatsAppStatus) === 'CONNECTED') return { success: true, alreadyConnected: true, status: this.getStatus() };
      if (this.status === 'ERROR' || this.status === 'DISCONNECTED') break;
      await new Promise(resolve => setTimeout(resolve, 250));
    }
    const detail = `trace=${this.traceId}; status=${this.status}; attempt=${this.connectionAttempt}; qrResetAttempted=${this.qrResetAttempted}; authRegistered=${this.authRegistered}`;
    console.error(`[WhatsApp ${this.traceId}] QR wait expired; ${detail}`);
    throw new Error(`WhatsApp QR code is not ready. ${detail}`);
  }

  async initSocket() {
    if (this.initPromise) return this.initPromise;
    this.initPromise = this._initSocket().finally(() => { this.initPromise = null; });
    return this.initPromise;
  }

  async _initSocket() {
    try {
      const attempt = ++this.connectionAttempt;
      if (!fs.existsSync(AUTH_DIR)) {
        fs.mkdirSync(AUTH_DIR, { recursive: true });
      }

      const { state, saveCreds } = await useMultiFileAuthState(AUTH_DIR);
      this.authRegistered = Boolean(state.creds.registered);
      const { version } = await fetchLatestBaileysVersion();

      console.info(`[WhatsApp ${this.traceId || 'startup'}] socket init attempt=${attempt}; baileysVersion=${version.join('.')}; authRegistered=${this.authRegistered}; browser=macOS/Chrome`);
      this.status = 'CONNECTING';
      this.broadcastStatus();

      this.sock = makeWASocket({
        version,
        logger: pino({ level: 'silent' }),
        printQRInTerminal: false,
        auth: state,
        browser: Browsers.macOS('Chrome'),
        markOnlineOnConnect: false,
        qrTimeout: 180000,
        connectTimeoutMs: 60000,
        defaultQueryTimeoutMs: 60000
      });

      this.sock.ev.on('creds.update', saveCreds);

      // Connection updates (QR, connection, disconnect)
      this.sock.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect, qr } = update;
        if (attempt !== this.connectionAttempt) {
          console.warn(`[WhatsApp ${this.traceId || 'startup'}] ignoring stale connection event; attempt=${attempt}; activeAttempt=${this.connectionAttempt}`);
          return;
        }

        if ((qr || connection === 'connecting') && this._pairReadyResolver) {
          this._pairReadyResolver();
          this._pairReadyResolver = null;
        }

        if (qr && !this.phoneNumber) {
          try {
            this.qrCodeDataUrl = await QRCode.toDataURL(qr);
            this.status = 'QR_READY';
            this.qrLoginRequested = false;
            console.info(`[WhatsApp ${this.traceId || 'startup'}] QR generated; attempt=${attempt}; qrLength=${qr.length}`);
            this.broadcastStatus();
          } catch (e) {
            console.error('[WhatsApp] QR Render error:', e);
          }
        }

        if (connection === 'close') {
          const disconnectCode = (lastDisconnect?.error as any)?.output?.statusCode;
          const wasLoggedOut = disconnectCode === DisconnectReason.loggedOut;
          const shouldReconnect = !wasLoggedOut;
          const error = lastDisconnect?.error;
          console.error(`[WhatsApp ${this.traceId || 'startup'}] connection closed; attempt=${attempt}; phase=${this.status}; code=${disconnectCode ?? 'unknown'}; reason=${error?.message || 'unknown'}; errorName=${error?.name || 'unknown'}; loggedOut=${wasLoggedOut}; reconnect=${shouldReconnect}; authRegistered=${this.authRegistered}; qrLoginRequested=${this.qrLoginRequested}`);

          if (wasLoggedOut && this.qrLoginRequested && !this.qrResetAttempted) {
            console.warn(`[WhatsApp ${this.traceId || 'startup'}] logged-out auth detected during QR flow; clearing auth directory and retrying once; authRegistered=${this.authRegistered}`);
            this.qrResetAttempted = true;
            this.qrAuthResetAttempted = true;
            this.authRegistered = false;
            this.sock = null;
            try {
              if (fs.existsSync(AUTH_DIR)) fs.rmSync(AUTH_DIR, { recursive: true, force: true });
            } catch (authError) {
              console.error(`[WhatsApp ${this.traceId || 'startup'}] failed to clear logged-out auth; directory=${AUTH_DIR}; error=${authError?.stack || authError}`);
              this.status = 'ERROR';
              this.broadcastStatus();
              return;
            }
            this.status = 'CONNECTING';
            this.broadcastStatus();
            setTimeout(() => this.initSocket().catch((retryError) => {
              console.error(`[WhatsApp ${this.traceId || 'startup'}] clean-auth retry failed; attempt=${this.connectionAttempt}; error=${retryError?.stack || retryError}`);
              this.status = 'ERROR';
              this.broadcastStatus();
            }), 500);
            return;
          }

          this.status = 'DISCONNECTED';
          this.qrCodeDataUrl = null;
          this.pairingCode = null;
          this.broadcastStatus();

          if (shouldReconnect) {
            setTimeout(() => this.initSocket().catch((retryError) => console.error(`[WhatsApp ${this.traceId || 'startup'}] reconnect failed; error=${retryError?.stack || retryError}`)), 5000);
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
          try {
            await this.handleIncomingMessage(msg);
          } catch (messageError) {
            console.error(`[WhatsApp ${this.traceId || 'ingest'}] message handler failed; upsertType=${type}; messageId=${msg.key?.id || 'unknown'}; error=${messageError?.stack || messageError}`);
          }
        }
      });

      // Groups update listening
      this.sock.ev.on('groups.update', async () => {
        await this.scanAndFilterGroups();
      });
    } catch (err) {
      console.error(`[WhatsApp ${this.traceId || 'startup'}] initialization error; attempt=${this.connectionAttempt}; error=${err?.stack || err}`);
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
      const groups: any[] = Object.values(groupData);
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
    const from = msg.key?.remoteJid || '';
    const isNewsletter = from.endsWith('@newsletter');
    if (!isNewsletter) {
      if (from.endsWith('@g.us')) console.debug(`[WhatsApp ${this.traceId || 'ingest'}] ignored group message; messageId=${msg.key?.id || 'unknown'}`);
      return;
    }

    const message = normalizeMessageContent(msg.message);
    if (!message) {
      console.warn(`[WhatsApp ${this.traceId || 'ingest'}] ignored undecryptable/empty Channel message; messageId=${msg.key?.id || 'unknown'}`);
      return;
    }

    // Unwrap common WhatsApp wrappers before reading supported census text/captions.
    const text =
      message.conversation ||
      message.extendedTextMessage?.text ||
      message.imageMessage?.caption ||
      message.videoMessage?.caption ||
      message.documentMessage?.caption ||
      message.documentWithCaptionMessage?.message?.documentMessage?.caption ||
      '';

    if (!text || text.length < 5) return;

    console.info(`[WhatsApp ${this.traceId || 'ingest'}] Channel census candidate; jid=${from}; messageId=${msg.key?.id || 'unknown'}; textLength=${text.length}`);

    // Parse the message using AI / Heuristic engine
    const rawTimestamp = msg.messageTimestamp;
    const timestampSeconds = typeof rawTimestamp === 'number'
      ? rawTimestamp
      : typeof rawTimestamp?.toNumber === 'function' ? rawTimestamp.toNumber() : Number(rawTimestamp);
    const receivedAt = Number.isFinite(timestampSeconds) && timestampSeconds > 0
      ? new Date(timestampSeconds * 1000)
      : new Date();
    const parsed = await parseRailwayMessage(text, { receivedAt });
    if (parsed && parsed.confidence >= 0.6) {
      const feedItem = {
        id: msg.key.id || `msg-${Date.now()}`,
        source: 'WhatsApp Channel',
        sender: msg.pushName || msg.key?.participant || 'WhatsApp Channel',
        timestamp: receivedAt.toISOString(),
        rawText: text,
        ...parsed
      };

      console.info(`[WhatsApp ${this.traceId || 'ingest'}] parsed Channel census; messageId=${feedItem.id}; confidence=${feedItem.confidence}; train=${feedItem.train_no}; loco=${feedItem.loco_no}; station=${feedItem.station_code}; time=${feedItem.time} WIB`);

      // Save to Supabase / local DB
      await saveSensusLog(feedItem);

      // Broadcast to connected PWA WebSockets in real time
      if (this.io) {
        this.io.emit('sensus:feed', feedItem);
      }
    } else {
      console.info(`[WhatsApp ${this.traceId || 'ingest'}] discarded non-census/low-confidence Channel message; messageId=${msg.key?.id || 'unknown'}; confidence=${parsed?.confidence ?? 0}; station=${parsed?.station_code || 'UNKNOWN'}`);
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
