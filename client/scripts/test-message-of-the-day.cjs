const assert = require('node:assert/strict');
const { test } = require('node:test');
const { loadTs } = require('./load-ts.cjs');

const { latestMessage, isMessageActive, expiryFromMinutes } = loadTs('lib/utils/message-of-the-day.ts');
const now = Date.parse('2026-12-28T12:00:00.000Z');

test('the most recently published message wins', () => {
  const older = { publishedAt: '2026-12-28T10:00:00.000Z' };
  const newer = { publishedAt: '2026-12-28T11:00:00.000+00:00' };
  assert.equal(latestMessage([older, newer]), newer);
  assert.equal(latestMessage([newer, older]), newer);
  assert.equal(latestMessage([]), null);
});

test('messages expire exactly at their expiry time', () => {
  const at = (expiresAt) => isMessageActive({ publishedAt: '', expiresAt }, now);
  assert.equal(at(null), true);
  assert.equal(at(undefined), true);
  assert.equal(at('2026-12-28T12:00:01.000Z'), true);
  assert.equal(at('2026-12-28T12:00:00.000Z'), false);
});

test('zero minutes means no expiry', () => {
  assert.equal(expiryFromMinutes(0, now), null);
  assert.equal(expiryFromMinutes(15, now), '2026-12-28T12:15:00.000Z');
});
