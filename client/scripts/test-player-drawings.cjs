const assert = require('node:assert/strict');
const { test } = require('node:test');
const { loadTs } = require('./load-ts.cjs');

const { listPlayerDrawings } = loadTs('lib/utils/player-drawings.ts', {
  '@/lib/utils': { resolveGameId: (ref) => (typeof ref === 'string' ? ref : ref?.$id ?? null) },
});

const options = [{ id: 'a', title: 'Map A' }, { id: 'b', title: 'Map B' }];
const lottery = (id, gameId, results) => ({
  $id: id, $createdAt: '2026-01-01', gameId, name: id, optionsJson: JSON.stringify(options), resultsJson: JSON.stringify(results),
});
const item = (sortIndex, gameId, extra = {}) => ({ sortIndex, gameId, title: `Game ${gameId}`, ...extra });
const tables = ['g1', 'g2'].map((game, i) => ({ tableNumber: 5 + i, game, players: [{ $id: 'p1' }] }));
const run = (input) =>
  listPlayerDrawings({ schedules: [], tables, optionsRows: [], photos: [], playerId: 'p1', ...input });

test('shows the drawn options of the own table only', () => {
  const [game] = run({
    schedules: [item(1, 'g1', { isActive: true })],
    optionsRows: [lottery('l1', 'g1', [{ table: 4, optionIds: ['a'] }, { table: 5, optionIds: ['b', 'gone'] }])],
  });
  assert.equal(game.tableNumber, 5);
  assert.deepEqual(game.results.map((r) => r.options.map((o) => o.id)), [['b']]);
});

test('hides games without a result for the table and finished games', () => {
  const optionsRows = [lottery('l1', 'g1', [{ table: 5, optionIds: ['a'] }]), lottery('l2', 'g2', []), lottery('l3', 'g2', [{ table: 1, optionIds: ['a'] }])];
  assert.deepEqual(run({ schedules: [item(1, 'g1', { isFinished: true }), item(2, 'g2')], optionsRows }), []);
});

test('lists upcoming games in schedule order, once per game', () => {
  const optionsRows = ['g1', 'g2'].map((g, i) => lottery(g, g, [{ table: 5 + i, optionIds: ['a'] }]));
  const games = run({ schedules: [item(3, 'g2'), item(2, 'g1'), item(4, 'g1'), item(1, undefined, { isActive: true })], optionsRows });
  assert.deepEqual(games.map((g) => g.gameId), ['g1', 'g2']);
});

test('photos are shown without a table, newest first', () => {
  const photos = [1, 2].map((n) => ({ $id: `f${n}`, $createdAt: `2026-01-0${n}`, name: `lottery_g3_${n}.jpg` }));
  const [game] = run({ schedules: [item(1, 'g3')], photos });
  assert.deepEqual([game.tableNumber, game.results, game.photoIds], [null, [], ['f2', 'f1']]);
});

test('returns at most the next two games with drawings', () => {
  const photos = [1, 2, 3, 4].map((n) => ({ $id: `f${n}`, $createdAt: '2026-01-01', name: `lottery_x${n}_1.jpg` }));
  const schedules = [item(0, 'x0'), ...[1, 2, 3, 4].map((n) => item(n, `x${n}`, { isFinished: n === 1 }))];
  assert.deepEqual(run({ schedules, photos }).map((g) => g.gameId), ['x2', 'x3']);
});
