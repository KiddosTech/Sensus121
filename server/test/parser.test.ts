import test from 'node:test';
import assert from 'node:assert';
import {
  parseWithHeuristics,
  getAvailableAiModels,
  setSelectedAiModel,
  getSelectedAiModel,
  getAiUsageStatus,
  consumeAiUsage,
  FREE_MONTHLY_AI_LIMIT
} from '../src/parser.ts';
import { findStation } from '../src/data/indonesianStations.ts';
import { verifyLicense } from '../src/supabase.ts';

test('Parser extracts KA, locomotive and station from standard railfan sensus format', () => {
  const message = 'Sensus Daop 8: KA 424 Commuter Line Dhoho bawa CC 201 83 25 Ls Stasiun Krian jam 14.15 aman';
  const result = parseWithHeuristics(message);

  assert.ok(result, 'Result should not be null');
  assert.match(result.train_no, /424/, 'Train number should contain 424');
  assert.equal(result.loco_no, 'CC 201 83 25', 'Locomotive number should match CC 201 83 25');
  assert.equal(result.status, 'Langsung (Ls)', 'Status should be Langsung (Ls)');
  assert.ok(result.lat && result.lng, 'Coordinates should be present');
});

test('Parser extracts Argo train and Gambir station', () => {
  const message = 'CC 206 13 55 dinas KA 1 Argo Bromo Anggrek lepas Stasiun Gambir (GMR) tepat waktu';
  const result = parseWithHeuristics(message);

  assert.ok(result);
  assert.equal(result.loco_no, 'CC 206 13 55');
  assert.equal(result.station_code, 'GMR');
  assert.equal(result.station_name, 'Gambir');
  assert.equal(result.status, 'Berangkat');
});

test('Station finder matches codes and names', () => {
  const gmr = findStation('GMR');
  assert.ok(gmr);
  assert.equal(gmr.name, 'Gambir');

  const sgu = findStation('Surabaya Gubeng');
  assert.ok(sgu);
  assert.equal(sgu.code, 'SGU');

  const yk = findStation('YK');
  assert.ok(yk);
  assert.equal(yk.city, 'Yogyakarta');
});

test('License verification handles Business, Priority, Executive, Selfhost and invalid keys', async () => {
  const businessResult = await verifyLicense('SENSUS-DEMO-BUSINESS');
  assert.equal(businessResult.valid, true);
  assert.equal(businessResult.tier, 'BUSINESS');

  const legacyProResult = await verifyLicense('SENSUS-DEMO-PRO');
  assert.equal(legacyProResult.valid, true);
  assert.equal(legacyProResult.tier, 'BUSINESS');

  const priorityResult = await verifyLicense('SENSUS-PRIORITY-75K');
  assert.equal(priorityResult.valid, true);
  assert.equal(priorityResult.tier, 'PRIORITY');

  const executiveResult = await verifyLicense('SENSUS-DEMO-EXECUTIVE');
  assert.equal(executiveResult.valid, true);
  assert.equal(executiveResult.tier, 'EXECUTIVE');

  const legacyVipResult = await verifyLicense('SENSUS-VIP-ACCESS');
  assert.equal(legacyVipResult.valid, true);
  assert.equal(legacyVipResult.tier, 'EXECUTIVE');

  const selfhost120 = await verifyLicense('SENSUS-SELFHOST-120K');
  assert.equal(selfhost120.valid, true);
  assert.equal(selfhost120.tier, 'SELFHOST_LIFETIME');

  const selfhost95 = await verifyLicense('SENSUS-SELFHOST-95K');
  assert.equal(selfhost95.valid, true);
  assert.equal(selfhost95.tier, 'SELFHOST_POWERFUL');

  const selfhost50 = await verifyLicense('SENSUS-SELFHOST-50K');
  assert.equal(selfhost50.valid, true);
  assert.equal(selfhost50.tier, 'SELFHOST_STANDARD');

  const selfhost25 = await verifyLicense('SENSUS-SELFHOST-25K');
  assert.equal(selfhost25.valid, true);
  assert.equal(selfhost25.tier, 'SELFHOST_LITE');

  const invalidResult = await verifyLicense('INVALID-KEY-123');
  assert.equal(invalidResult.valid, false);
  assert.equal(invalidResult.tier, 'ECONOMY');
});

test('AI Model registry supports GPT OSS 20B and Qwen 3.8 27B and enforces 12/month Free quota', () => {
  const models = getAvailableAiModels();
  const keys = models.map(m => m.key);
  assert.ok(keys.includes('gpt-oss-20b'), 'Should include GPT OSS 20B');
  assert.ok(keys.includes('qwen-3.8-27b'), 'Should include Qwen 3.8 27B');

  setSelectedAiModel('qwen-3.8-27b');
  assert.equal(getSelectedAiModel().key, 'qwen-3.8-27b');
  setSelectedAiModel('gpt-oss-20b');
  assert.equal(getSelectedAiModel().key, 'gpt-oss-20b');

  assert.equal(FREE_MONTHLY_AI_LIMIT, 12);
  const testClient = `test-quota-${Date.now()}`;
  for (let i = 0; i < 12; i++) {
    const res = consumeAiUsage(testClient, 'FREE');
    assert.equal(res.allowed, true);
  }
  const overLimit = consumeAiUsage(testClient, 'FREE');
  assert.equal(overLimit.allowed, false);
  assert.equal(overLimit.quotaExceeded, true);
  assert.equal(overLimit.remaining, 0);

  const priorityStatus = getAiUsageStatus(testClient, 'PRIORITY');
  assert.equal(priorityStatus.unlimited, true);
  assert.equal(priorityStatus.quotaExceeded, false);
});
