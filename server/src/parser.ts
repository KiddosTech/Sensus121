/**
 * AI-Driven Railway Intelligence Parser
 * Integrates Groq API (GPT OSS 20B & Qwen 3.8 27B), Hugging Face Inference API,
 * Monthly Free-Tier Quota Enforcement (12 Usage/Month),
 * and high-accuracy heuristic rule parser for Indonesian railway syntax.
 * Copyright © Ahmad Ilham Kurniawan 2026. All rights reserved.
 */

import { Groq } from 'groq-sdk';
import { findStation } from './data/indonesianStations.ts';
import dotenv from 'dotenv';
dotenv.config();

export const FREE_MONTHLY_AI_LIMIT = 12;
const JAKARTA_TIME_ZONE = 'Asia/Jakarta';

function formatWibTime(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: JAKARTA_TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).format(date);
}

function extractCensusTime(text: string, receivedAt: Date): { time: string; timeSource: string; reportedTime: string | null; receivedTime: string } {
  const match = text.match(/\b(?:jam|pukul)\s*([01]?\d|2[0-3])[:.]([0-5]\d)\b/i)
    || text.match(/\b([01]?\d|2[0-3])[:.]([0-5]\d)\b/);
  const receivedTime = formatWibTime(receivedAt);
  if (match) {
    const reportedTime = `${match[1].padStart(2, '0')}:${match[2]}`;
    return { time: reportedTime, timeSource: 'Census report (WIB)', reportedTime, receivedTime };
  }
  return { time: receivedTime, timeSource: 'WhatsApp received time (WIB)', reportedTime: null, receivedTime };
}

export const AI_MODELS = {
  'gpt-oss-20b': {
    key: 'gpt-oss-20b',
    id: 'openai/gpt-oss-20b',
    name: 'GPT OSS 20B',
    provider: 'Groq',
    description: 'Fast open-weights 20B reasoning model via Groq'
  },
  'qwen-3.8-27b': {
    key: 'qwen-3.8-27b',
    id: 'qwen-3.8-27b',
    name: 'Qwen 3.8 27B',
    provider: 'Groq',
    description: 'High-accuracy multilingual 27B model via Groq'
  }
};

let selectedModelKey = process.env.GROQ_MODEL_KEY && AI_MODELS[process.env.GROQ_MODEL_KEY]
  ? process.env.GROQ_MODEL_KEY
  : 'gpt-oss-20b';

// In-memory monthly AI usage tracker: Map<`${clientKey}:${YYYY-MM}`, number>
const monthlyUsageMap = new Map();

function getCurrentMonthKey() {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function getAvailableAiModels() {
  return Object.values(AI_MODELS);
}

export function getSelectedAiModel() {
  return AI_MODELS[selectedModelKey] || AI_MODELS['gpt-oss-20b'];
}

export function setSelectedAiModel(modelKey) {
  if (!AI_MODELS[modelKey]) {
    throw new Error(`Model AI tidak dikenal: ${modelKey}. Pilihan: ${Object.keys(AI_MODELS).join(', ')}`);
  }
  selectedModelKey = modelKey;
  return AI_MODELS[selectedModelKey];
}

export function isPaidOrSelfhostTier(tier) {
  if (!tier) return false;
  const t = tier.toUpperCase();
  return t !== 'FREE' && t !== 'ECONOMY';
}

export function getAiUsageStatus(clientKey: string = 'default-free', tier: string = 'FREE') {
  const month = getCurrentMonthKey();
  const storageKey = `${clientKey}:${month}`;
  const used = monthlyUsageMap.get(storageKey) || 0;
  const unlimited = isPaidOrSelfhostTier(tier);
  const limit = unlimited ? null : FREE_MONTHLY_AI_LIMIT;
  const remaining = unlimited ? null : Math.max(0, FREE_MONTHLY_AI_LIMIT - used);

  return {
    month,
    tier: (tier || 'FREE').toUpperCase(),
    used,
    limit,
    remaining,
    unlimited,
    quotaExceeded: !unlimited && used >= FREE_MONTHLY_AI_LIMIT,
    selectedModel: getSelectedAiModel()
  };
}

export function consumeAiUsage(clientKey = 'default-free', tier = 'FREE') {
  const status = getAiUsageStatus(clientKey, tier);
  if (status.quotaExceeded) {
    return { allowed: false, ...status };
  }
  const month = getCurrentMonthKey();
  const storageKey = `${clientKey}:${month}`;
  const nextUsed = status.used + 1;
  monthlyUsageMap.set(storageKey, nextUsed);
  return {
    allowed: true,
    ...getAiUsageStatus(clientKey, tier)
  };
}

let groqClient = null;
if (process.env.GROQ_API_KEY) {
  try {
    groqClient = new Groq({ apiKey: process.env.GROQ_API_KEY });
    console.log('[AI-Parser] Groq client initialized.');
  } catch (e) {
    console.warn('[AI-Parser] Failed to init Groq:', e.message);
  }
}

/**
 * Heuristic fallback parser designed specifically for Indonesian WhatsApp railfan group formats:
 * Examples:
 * "Sensus Daop 8: KA 424 Commuter Line Dhoho bawa CC 201 83 25 Ls Stasiun Krian jam 14.15"
 * "KA 75 Pandalungan (CC 203 98 04) lepas Stasiun Gambir (GMR) tepat"
 * "CC 206 13 55 dinas KA 1 Argo Bromo Anggrek masuk JNG jalur 3"
 */
export function parseWithHeuristics(rawText: string, receivedAt: Date = new Date()) {
  if (!rawText || typeof rawText !== 'string') return null;

  const text = rawText.trim();

  // 1. Extract Locomotive Code
  const locoRegex = /\b(CC\s*(?:201|202|203|204|205|206|300)\s*(?:\d{2}\s*\d{2}|\d{2})?|BB\s*(?:200|201|202|203|204|300|301|302|303|304|305|306)\s*(?:\d{2}\s*\d{2}|\d{2})?|KRL|KRDE|KRD|KCIC\s*400AF)\b/i;
  const locoMatch = text.match(locoRegex);
  const locomotive = locoMatch ? locoMatch[0].toUpperCase().replace(/\s+/g, ' ') : null;

  // 2. Extract Train Number and Name
  const kaNumberRegex = /\b(?:KA|KP|KLB|PLB)[\s.]*([0-9A-Z/-]+)?(?:\s+([A-Za-z0-9\s'-]+?)(?=\s+(?:bawa|dinas|lepas|masuk|ls|bho|tiba|berangkat|di|stasiun|cc|bb|\n|$)))?/i;
  const kaMatch = text.match(kaNumberRegex);

  let trainNo = null;
  let trainName = null;

  if (kaMatch) {
    trainNo = kaMatch[0].trim();
    if (kaMatch[1] && /^\d+$/.test(kaMatch[1])) {
      trainNo = `KA ${kaMatch[1]}`;
    }
    if (kaMatch[2] && kaMatch[2].length > 2) {
      trainName = kaMatch[2].trim();
    }
  }

  // Common named trains if not captured
  const knownTrains = [
    'Argo Bromo Anggrek', 'Argo Wilis', 'Argo Lawu', 'Argo Dwipangga', 'Argo Sindoro', 'Argo Muria',
    'Argo Semeru', 'Argo Parahyangan', 'Gajayana', 'Bima', 'Turangga', 'Taksaka', 'Lodaya',
    'Malabar', 'Jayabaya', 'Matarmaja', 'Pandalungan', 'Kertajaya', 'Pasundan', 'Kahuripan',
    'Logawa', 'Probowangi', 'Sritanjung', 'Dhoho', 'Penataran', 'Commuter Line', 'Bandara'
  ];
  for (const kt of knownTrains) {
    if (new RegExp(`\\b${kt}\\b`, 'i').test(text)) {
      trainName = kt;
      break;
    }
  }

  // 3. Extract Station
  let station = null;
  const parenCodeMatch = text.match(/\(([A-Z]{2,4})\)/);
  if (parenCodeMatch) {
    const candidate = findStation(parenCodeMatch[1]);
    if (candidate) station = candidate;
  }

  if (!station) {
    const stationMention = text.match(/(?:stasiun|sta\.?|lepas|berangkat(?:\s+dari)?|tiba\s+di)\s+([A-Za-z][A-Za-z\s.'-]{1,45}?)(?=\s+(?:jam|pukul|\d{1,2}[:.]\d{2}|tepat|telat|bawa|jalur|ditarik|dinas|\(|\[|\n|$))/i);
    if (stationMention && stationMention[1]) {
      const candidate = stationMention[1].trim();
      station = findStation(candidate);
    }
  }

  if (!station) {
    const stationCodes = text.match(/\b[A-Z]{2,4}\b/g) || [];
    for (const code of stationCodes) {
      const found = findStation(code);
      if (found) { station = found; break; }
    }
  }

  // 4. Extract Operational Notes & Status
  let status = 'Melintas';
  if (/(\bls\b|langsung)/i.test(text)) status = 'Langsung (Ls)';
  else if (/(\bberhenti\b|\bbho\b)/i.test(text)) status = 'Berhenti (Bho)';
  else if (/(\blepas\b|\bberangkat\b)/i.test(text)) status = 'Berangkat';
  else if (/(\bmasuk\b|\btiba\b)/i.test(text)) status = 'Tiba / Masuk Jalur';
  else if (/(\btelat\b|\bterlambat\b|\bktl\b)/i.test(text)) status = 'Terlambat';
  else if (/(\btepat\b)/i.test(text)) status = 'Tepat Waktu';

  const eventTime = extractCensusTime(text, receivedAt);

  return {
    train_no: trainNo || 'KA -',
    train_name: trainName || 'Kereta Api',
    loco_no: locomotive || 'Loco Unidentified',
    station_code: station ? station.code : 'UNKNOWN',
    station_name: station ? station.name : 'Unknown Station',
    daop: station ? station.daop : 'Unknown region',
    lat: station ? station.lat : null,
    lng: station ? station.lng : null,
    status,
    notes: text,
    time: eventTime.time,
    timeSource: eventTime.timeSource,
    reportedTime: eventTime.reportedTime,
    receivedTime: eventTime.receivedTime,
    timeZone: 'Asia/Jakarta',
    confidence: (locomotive ? 0.4 : 0) + (trainNo ? 0.3 : 0) + (station ? 0.3 : 0),
    method: 'heuristic-rules'
  };
}

/**
 * AI-powered train message parser using Groq (GPT OSS 20B or Qwen 3.8 27B)
 */
export async function parseWithGroq(rawText: string, modelKeyOverride = null, receivedAt: Date = new Date()) {
  if (!groqClient || !process.env.GROQ_API_KEY) return null;

  const modelInfo = (modelKeyOverride && AI_MODELS[modelKeyOverride])
    ? AI_MODELS[modelKeyOverride]
    : getSelectedAiModel();
  const groqModelId = process.env.GROQ_MODEL || modelInfo.id;

  try {
    const prompt = `You are a specialist parser for Indonesian railway monitoring feeds (Sensus Kereta Api).
Extract the following JSON entities from this WhatsApp message:
- train_no (e.g. "KA 424", "KA 1")
- train_name (e.g. "Commuter Line Dhoho", "Argo Bromo Anggrek")
- loco_no (e.g. "CC 201 83 25", "CC 206 13 55")
- station_query (e.g. "Gambir", "Krian", "GMR", "KTS")
- status (e.g. "Langsung", "Berhenti", "Berangkat", "Tiba")
- time (HH:mm exactly as reported in the census, or null if absent; do not invent a time)
- notes (brief summary)

Message: "${rawText}"

Reply ONLY with valid raw JSON without markdown backticks or commentary:
{"train_no": string, "train_name": string, "loco_no": string, "station_query": string, "status": string, "time": string|null, "notes": string}`;

    const completion = await groqClient.chat.completions.create({
      model: groqModelId,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.1,
      response_format: { type: 'json_object' }
    });

    const parsedJson = JSON.parse(completion.choices[0]?.message?.content || '{}');
    const station = findStation(parsedJson.station_query);
    const censusTime = extractCensusTime(rawText, receivedAt);

    return {
      train_no: parsedJson.train_no || 'KA -',
      train_name: parsedJson.train_name || 'Kereta Api',
      loco_no: parsedJson.loco_no || 'Loco Unidentified',
      station_name: station ? station.name : 'Unknown Station',
      station_code: station ? station.code : 'UNKNOWN',
      daop: station ? station.daop : 'Unknown region',
      lat: station ? station.lat : null,
      lng: station ? station.lng : null,
      status: parsedJson.status || 'Melintas',
      notes: parsedJson.notes || rawText,
      time: censusTime.time,
      timeSource: censusTime.timeSource,
      reportedTime: censusTime.reportedTime,
      receivedTime: censusTime.receivedTime,
      timeZone: JAKARTA_TIME_ZONE,
      confidence: (station ? 0.4 : 0) + (parsedJson.train_no && parsedJson.train_no !== 'KA -' ? 0.3 : 0) + (parsedJson.loco_no && parsedJson.loco_no !== 'Loco Unidentified' ? 0.3 : 0),
      method: `groq-${modelInfo.key}`,
      ai_model: modelInfo.name
    };
  } catch (err) {
    console.warn(`[AI-Parser] Groq (${groqModelId}) extraction error, falling back:`, err.message);
    return null;
  }
}

/**
 * Universal Parser entrypoint: enforces Free 12 Usage/Month quota, tries Groq AI, falls back to heuristics
 */
export async function parseRailwayMessage(
  rawMessage: string,
  options: { tier?: string; clientKey?: string; modelKey?: string | null; receivedAt?: Date } = {}
) {
  if (!rawMessage || typeof rawMessage !== 'string') return null;

  const {
    tier = 'FREE',
    clientKey = 'default-free',
    modelKey = null
  } = options;
  const receivedAt = options.receivedAt instanceof Date && !Number.isNaN(options.receivedAt.getTime()) ? options.receivedAt : new Date();

  const usageBefore = getAiUsageStatus(clientKey, tier);
  const activeModel = (modelKey && AI_MODELS[modelKey]) ? AI_MODELS[modelKey] : getSelectedAiModel();

  // Check Free tier 12 Usage/Month AI quota
  if (!usageBefore.quotaExceeded && process.env.GROQ_API_KEY) {
    const aiResult = await parseWithGroq(rawMessage, activeModel.key, receivedAt);
    if (aiResult && (aiResult.loco_no !== 'Loco Unidentified' || aiResult.train_no !== 'KA -')) {
      const updatedUsage = consumeAiUsage(clientKey, tier);
      return {
        ...aiResult,
        ai_usage: updatedUsage
      };
    }
  }

  // Fallback to Indonesian Railway Heuristic Regex Rules
  const heuristicResult = parseWithHeuristics(rawMessage, receivedAt);
  return {
    ...heuristicResult,
    ai_model: activeModel.name,
    ai_quota_exceeded: usageBefore.quotaExceeded,
    ai_usage: usageBefore
  };
}
