import assert from 'node:assert/strict';
import test from 'node:test';

import {
  canUseSmartTool,
  clampBoundingBox,
  normalizeSettings,
  startOfLocalWeek,
} from '../src/domain/privacy-rules.ts';

test('free scans permit image tools but gate Pro tools and the sixth smart scan', () => {
  assert.equal(canUseSmartTool('photo', false, 4), true);
  assert.equal(canUseSmartTool('screenshot', false, 5), false);
  assert.equal(canUseSmartTool('id', false, 0), false);
  assert.equal(canUseSmartTool('document', true, 50), true);
});

test('week starts Monday in local time', () => {
  const start = startOfLocalWeek(new Date(2026, 7, 9, 18, 30));
  assert.equal(start.getDay(), 1);
  assert.equal(start.getDate(), 3);
  assert.equal(start.getHours(), 0);
});

test('normalized redaction coordinates cannot escape the source image', () => {
  assert.deepEqual(
    clampBoundingBox({ x: -0.2, y: 0.9, width: 1.4, height: 0.5 }),
    { x: 0, y: 0.9, width: 1, height: 0.09999999999999998 },
  );
});

test('stored settings merge safely and never enable replacement by omission', () => {
  const settings = normalizeSettings({ detectors: { face: false } });
  assert.equal(settings.detectors.face, false);
  assert.equal(settings.detectors.email, true);
  assert.equal(settings.replaceOriginal, false);
  assert.equal(settings.autoRemoveMetadata, true);
});
