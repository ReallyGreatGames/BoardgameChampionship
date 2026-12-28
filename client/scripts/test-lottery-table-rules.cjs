const assert = require('node:assert/strict');
const { test } = require('node:test');
const { loadTs } = require('./load-ts.cjs');

const { computeDraw } = loadTs('lib/utils/lottery-draw.ts');
const rulesModule = loadTs('lib/utils/lottery-table-rules.ts');
const { parseOptionsLottery } = loadTs('lib/utils/options-lottery.ts');

const option = (id, weight, maxPerTable = 1) => ({ id, title: id, weight, maxPerTable });
const options = [option('s5', 3), option('s6', 3), option('s7', 1)];
const tables = Array.from({ length: 12 }, (_, i) => i + 1);
const rule = (kind, ruleTables, extra = {}) => ({
  id: kind + ruleTables.join(), kind, tables: ruleTables, optionIds: [], weights: {}, ...extra,
});
const byTable = (results) => Object.fromEntries(results.map((r) => [r.table, r.optionIds.join()]));

test('fixed tables always get their result and the rest keeps the weights', () => {
  for (let i = 0; i < 300; i++) {
    const drawn = byTable(computeDraw(options, 1, tables, false, [rule('fixed', [1, 2, 10, 11], { optionIds: ['s7'] })]));
    assert.deepEqual([1, 2, 10, 11].map((t) => drawn[t]), ['s7', 's7', 's7', 's7']);
    assert.equal(Object.values(drawn).filter((id) => id === 's7').length, 5);
    assert.equal(Object.keys(drawn).length, 12);
  }
});

test('all three rules work together', () => {
  const rules = [
    rule('exclude', [3]),
    rule('fixed', [1], { optionIds: ['s7'] }),
    rule('weights', [4, 5], { weights: { s5: 0, s6: 1, s7: 1 } }),
  ];
  const seen = new Set();
  for (let i = 0; i < 300; i++) {
    const results = computeDraw(options, 1, tables, false, rules);
    const drawn = byTable(results);
    assert.deepEqual(results.map((r) => r.table), tables.filter((t) => t !== 3));
    assert.equal(drawn[1], 's7');
    seen.add(drawn[4]).add(drawn[5]);
  }
  assert.deepEqual([...seen].sort(), ['s6', 's7']);
});

test('own weights are real chances even for a single table', () => {
  let rare = 0;
  for (let i = 0; i < 4000; i++) {
    const drawn = byTable(computeDraw(options, 1, tables, false, [rule('weights', [4], { weights: { s5: 3, s6: 0, s7: 1 } })]));
    rare += drawn[4] === 's7' ? 1 : 0;
  }
  assert.ok(rare > 800 && rare < 1200, `${rare} of 4000`);
});

test('same for all tables applies to the tables without a rule', () => {
  const drawn = byTable(computeDraw(options, 1, tables, true, [rule('fixed', [1], { optionIds: ['s7'] }), rule('exclude', [2])]));
  assert.equal(drawn[1], 's7');
  assert.equal(drawn[2], undefined);
  assert.equal(new Set(tables.slice(2).map((t) => drawn[t])).size, 1);
});

test('rules may cover every table or tables the game no longer has', () => {
  assert.deepEqual(computeDraw(options, 1, [1, 2], false, [rule('exclude', [1, 2])]), []);
  assert.deepEqual(computeDraw(options, 1, [1], false, [rule('fixed', [1, 99], { optionIds: ['s5'] })]), [{ table: 1, optionIds: ['s5'] }]);
});

test('invalid rules are reported and never drawn', () => {
  const check = (rules, pulls = 1) => rulesModule.validateTableRules(rules, options, pulls);
  assert.equal(check([rule('exclude', [])]), 'rule-no-tables');
  assert.equal(check([rule('exclude', [1]), rule('fixed', [1], { optionIds: ['s5'] })]), 'rule-duplicate-table');
  assert.equal(check([rule('fixed', [1])]), 'rule-invalid-fixed');
  assert.equal(check([rule('fixed', [1], { optionIds: ['gone'] })]), 'rule-invalid-fixed');
  assert.equal(check([rule('fixed', [1], { optionIds: ['s5', 's5'] })], 2), 'rule-invalid-fixed');
  assert.equal(check([rule('weights', [1], { weights: { s5: -1 } })]), 'rule-invalid-weight');
  assert.equal(check([rule('weights', [1], { weights: { s5: 0, s6: 0, s7: 0 } })]), 'rule-insufficient-weights');
  assert.equal(check([rule('exclude', [1]), rule('fixed', [2], { optionIds: ['s7'] }), rule('weights', [3])]), null);
  assert.throws(() => computeDraw(options, 1, tables, false, [rule('fixed', [1])]));
});

test('drawings without the new column still load', () => {
  for (const tableRulesJson of [undefined, null, '', 'broken', '{}']) {
    const row = { optionsJson: '[]', resultsJson: '[]', tableRulesJson };
    assert.deepEqual(parseOptionsLottery(row).tableRules, []);
  }
});

test('removing an option also removes it from the rules', () => {
  const [cleaned] = rulesModule.removeOptionFromRules([rule('fixed', [1], { optionIds: ['s7'], weights: { s7: 2, s5: 1 } })], 's7');
  assert.deepEqual([cleaned.optionIds, cleaned.weights], [[], { s5: 1 }]);
});

test('one shared result is only reported when every table has it', () => {
  const same = (results) => rulesModule.hasSameResultEverywhere({ results }, [1, 2]);
  const result = (table, id) => ({ table, optionIds: [id] });
  assert.equal(same([result(1, 'a'), result(2, 'a')]), true);
  assert.equal(same([result(1, 'a'), result(2, 'b')]), false);
  assert.equal(same([result(1, 'a')]), false);
});
