const assert = require('node:assert/strict');
const { test } = require('node:test');
const { loadTs } = require('./load-ts.cjs');

const mocks = {
  '@/lib/utils': {
    resolveGameId: (ref) => (typeof ref === 'string' ? ref : ref?.$id ?? null),
    teamName: (player) => player.team ?? '',
  },
};
const q = loadTs('lib/utils/result-questions.ts', mocks);
const stats = loadTs('lib/utils/result-question-stats.ts', mocks);

const question = (id, type, extra = {}) => ({
  id, type, label: { de: id, en: id }, scope: 'table', required: false, options: [], ...extra,
});

test('malformed stored JSON is ignored', () => {
  for (const raw of [undefined, null, '', '{', '5', '{}', '[null, {"id":1}, {"id":"a","type":"date"}]']) {
    assert.deepEqual(q.parseQuestions(raw), []);
  }
  for (const raw of [undefined, null, '', '{', '5', '[]', '{"a":1}']) {
    assert.deepEqual(q.parseAnswers(raw), {});
  }
});

test('values are parsed by type', () => {
  assert.equal(q.parseAnswerValue('integer', ' 12 '), 12);
  assert.equal(q.parseAnswerValue('integer', '1.5'), null);
  assert.equal(q.parseAnswerValue('decimal', '1,5'), 1.5);
  assert.equal(q.parseAnswerValue('decimal', '1.2.3'), null);
  assert.equal(q.parseAnswerValue('boolean', 'false'), false);
  assert.equal(q.parseAnswerValue('string', '  '), null);
});

test('required, optional, invalid and per-player answers gate completeness', () => {
  const required = question('r', 'boolean', { required: true });
  const optional = question('o', 'integer');
  const perPlayer = question('p', 'string', { scope: 'player', required: true });
  assert.equal(q.areAnswersComplete([], {}), true);
  assert.equal(q.areAnswersComplete([required], {}), false);
  assert.equal(q.areAnswersComplete([required], { r: ['false'] }), true);
  assert.equal(q.areAnswersComplete([optional], {}), true);
  assert.equal(q.areAnswersComplete([optional], { o: ['x'] }), false);
  assert.equal(q.areAnswersComplete([perPlayer], { p: ['a', 'b', 'c', ''] }), false);
  assert.equal(q.areAnswersComplete([perPlayer], { p: ['a', 'b', 'c', 'd'] }), true);
});

test('answers outside the predefined options are invalid', () => {
  const { options, invalid } = q.normalizeOptions('decimal', '1,5\n2\n\n2\nabc');
  assert.deepEqual([options, invalid], [['1.5', '2'], ['abc']]);
  const choice = question('c', 'decimal', { options });
  assert.equal(q.answerState(choice, '1.5'), 'valid');
  assert.equal(q.answerState(choice, '3'), 'invalid');
});

test('answers survive a save and reload, including false and zero', () => {
  const questions = [question('b', 'boolean'), question('n', 'integer', { scope: 'player' })];
  let drafts = q.setAnswer({}, 'b', 0, 'false');
  drafts = q.setAnswer(drafts, 'n', 2, '0');
  const raw = q.serializeAnswers(questions, drafts);
  assert.equal(raw, '{"b":[false],"n":[null,null,0,null]}');
  assert.equal(q.serializeAnswers(questions, q.parseAnswers(raw)), raw);
});

const results = [
  { gameId: 'g', table: 2, submitted: true, placements: ['1', '2', '3', '4'], scores: [9, 8, 7, 0], note: 'a, "b"', statistics: '{"b":[true],"n":[1,2,3,null]}' },
  { gameId: 'g', table: 1, submitted: true, statistics: '{"b":[false],"n":[4,null,null,null]}' },
  { gameId: 'g', table: 3, submitted: false, statistics: '{"b":[true],"n":[99,99,99,99]}' },
  { gameId: 'x', table: 1, submitted: true, statistics: '{"b":[true]}' },
];

test('summaries only use submitted results of the game', () => {
  const b = stats.summarizeQuestion(question('b', 'boolean'), results, 'g');
  assert.deepEqual([b.answered, b.counts], [2, [{ value: 'true', count: 1 }, { value: 'false', count: 1 }]]);
  const n = stats.summarizeQuestion(question('n', 'integer', { scope: 'player' }), results, 'g');
  assert.deepEqual([n.answered, n.counts, n.numbers], [4, ['1', '2', '3', '4'].map((value) => ({ value, count: 1 })), { min: 1, avg: 2.5, median: 2.5, max: 4 }]);
  const entered = [10, 9, null, 10];
  const d = stats.summarizeQuestion(question('n', 'integer', { scope: 'player' }), [{ gameId: 'g', table: 1, submitted: true, statistics: JSON.stringify({ n: entered }) }], 'g');
  assert.deepEqual(d.counts, [{ value: '9', count: 1 }, { value: '10', count: 2 }]);
});

test('export has one CSV row per player and neutralises formulas', () => {
  const questions = [question('b', 'boolean'), question('n', 'integer', { scope: 'player' })];
  const data = stats.buildStatisticsExport({
    gameId: 'g', gameName: 'Game', questions, labelOf: (x) => x.label.en, results,
    tables: [{ tableNumber: 2, game: 'g', players: [{ name: '=SUM(A1)', team: 'Team' }] }],
  });
  assert.deepEqual(data.tables.map((x) => x.table), [1, 2]);
  assert.equal(data.tables[1].answers.b, true);
  assert.equal(data.tables[1].players[2].answers.n, 3);
  const lines = stats.statisticsToCsv(data).split('\r\n');
  assert.equal(lines.length, 9);
  assert.equal(lines[0], 'table,seat,player,team,placement,score,note,b,n');
  assert.equal(lines[1], '1,1,,,,,,false,4');
  assert.equal(lines[5], `2,1,'=SUM(A1),Team,1,9,"a, ""b""",true,1`);
  assert.equal(lines[8], '2,4,,,4,0,"a, ""b""",true,');
});
