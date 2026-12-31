const assert = require('node:assert/strict');
const { test } = require('node:test');
const { loadTs } = require('./load-ts.cjs');

const { resolvePlayerDrawings } = loadTs('lib/utils/player-drawings.ts', {
  '@/lib/utils': { resolveGameId: (ref) => (typeof ref === 'string' ? ref : ref?.$id ?? null) },
});

const options = [{ id: 'a', title: 'Map A' }, { id: 'b', title: 'Map B' }];
const lottery = (id, gameId, results) => ({
  $id: id, $createdAt: '2026-01-01', gameId, name: id, optionsJson: JSON.stringify(options), resultsJson: JSON.stringify(results),
});
const tables = [{ tableNumber: 5, game: 'g1', players: [{ $id: 'p1' }] }];
const run = (input) =>
  resolvePlayerDrawings({ gameId: 'g1', playerId: 'p1', tables, optionsRows: [], photos: [], ...input });

test('shows the drawn options of the own table only', () => {
  const drawings = run({
    optionsRows: [
      lottery('l1', 'g1', [{ table: 4, optionIds: ['a'] }, { table: 5, optionIds: ['b', 'gone'] }]),
      lottery('l2', 'g1', [{ table: 4, optionIds: ['a'] }]),
      lottery('l3', 'g2', [{ table: 5, optionIds: ['a'] }]),
    ],
  });
  assert.deepEqual(drawings.results.map((r) => [r.id, r.options.map((o) => o.id)]), [['l1', ['b']]]);
});

test('is null while nothing was drawn for the table', () => {
  assert.equal(run({}), null);
  assert.equal(run({ optionsRows: [lottery('l1', 'g1', []), lottery('l2', 'g1', [{ table: 1, optionIds: ['a'] }])] }), null);
});

test('photos are shown without a table, newest first', () => {
  const photos = [1, 2].map((n) => ({ $id: `f${n}`, $createdAt: `2026-01-0${n}`, name: `lottery_g3_${n}.jpg` }));
  assert.deepEqual(run({ gameId: 'g3', photos }), { results: [], photoIds: ['f2', 'f1'] });
});
