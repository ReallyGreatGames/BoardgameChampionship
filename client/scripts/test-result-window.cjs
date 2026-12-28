/* global __dirname */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');

const source = fs.readFileSync(path.resolve(__dirname, '../lib/utils/result-window.ts'), 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
const loaded = { exports: {} };
new Function('require', 'module', 'exports', outputText)(require, loaded, loaded.exports);
const { gameAcceptsResults } = loaded.exports;

const slot = (sortIndex, gameId, flags = {}) => ({ sortIndex, gameId, ...flags });

test('active, finished and earlier games are open, future games are not', () => {
  const schedule = [
    slot(3, 'c', { isActive: true }),
    slot(1, 'a', { isFinished: true }),
    slot(4, 'd'),
    slot(2, 'b'),
  ];
  assert.deepEqual(['a', 'b', 'c', 'd'].map((id) => gameAcceptsResults(schedule, id)), [true, true, true, false]);
});

test('a break being active keeps the game before it open', () => {
  const schedule = [slot(1, 'a'), slot(2, undefined, { isActive: true }), slot(3, 'b')];
  assert.equal(gameAcceptsResults(schedule, 'a'), true);
  assert.equal(gameAcceptsResults(schedule, 'b'), false);
});

test('with nothing active only finished games are open', () => {
  const schedule = [slot(1, 'a', { isFinished: true }), slot(2, 'b')];
  assert.equal(gameAcceptsResults(schedule, 'a'), true);
  assert.equal(gameAcceptsResults(schedule, 'b'), false);
});

test('missing or unknown games are closed', () => {
  assert.equal(gameAcceptsResults([slot(1, undefined, { isActive: true })], undefined), false);
  assert.equal(gameAcceptsResults([slot(1, 'a', { isActive: true })], 'x'), false);
});
