const assert = require('node:assert/strict');
const { test } = require('node:test');
const { loadTs } = require('./load-ts.cjs');

const { resolvePlayerGameResult } = loadTs('lib/utils/player-results.ts', {
  '@/lib/utils': { resolveGameId: (ref) => (typeof ref === 'string' ? ref : ref?.$id ?? null) },
});

const players = ['p1', 'p2', 'p3', 'p4'].map(($id) => ({ $id }));
const tables = [
  { tableNumber: 7, game: { $id: 'g1' }, players },
  { tableNumber: 2, game: 'g2', players: [...players].reverse() },
];
const result = {
  gameId: 'g1',
  table: 7,
  placements: ['1', '2', '2', '4'],
  scores: [50, 40, 40, 0],
  submitted: true,
};

test('submitted result yields place, score and shared tie points', () => {
  const r = resolvePlayerGameResult(tables, [result], 'g1', 'p2');
  assert.deepEqual([r.table.tableNumber, r.seat, r.status, r.placement, r.score, r.points], [7, 1, 'submitted', 2, 40, 2.5]);
});

test('a score of zero is kept', () => {
  assert.equal(resolvePlayerGameResult(tables, [result], 'g1', 'p4').score, 0);
});

test('saved results show the entry but award no points', () => {
  const r = resolvePlayerGameResult(tables, [{ ...result, submitted: false }], 'g1', 'p1');
  assert.deepEqual([r.status, r.placement, r.points], ['saved', 1, null]);
});

test('blank placements are not read as place zero', () => {
  const r = resolvePlayerGameResult(tables, [{ ...result, placements: ['', '', '', ''] }], 'g1', 'p1');
  assert.deepEqual([r.placement, r.points], [null, null]);
});

test('no result and no table', () => {
  assert.equal(resolvePlayerGameResult(tables, [result], 'g2', 'p1').status, 'none');
  assert.equal(resolvePlayerGameResult(tables, [result], 'g2', 'p1').table.tableNumber, 2);
  assert.equal(resolvePlayerGameResult(tables, [result], 'g1', 'nobody').table, null);
});
