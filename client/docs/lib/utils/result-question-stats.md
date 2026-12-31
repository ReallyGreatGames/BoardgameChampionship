# `lib/utils/result-question-stats.ts`

[← lib/utils](README.md)

## Purpose

Summaries and the JSON/CSV export of the additional result statistics. Only
submitted results of the given game count, everywhere in this file.

## Exports

| Export | Signature | Purpose |
|---|---|---|
| `summarizeQuestion(question, results, gameId)` | `(ResultQuestion, Result[], string) => QuestionSummary` | Aggregates all answers to one question |
| `buildStatisticsExport(input)` | `({ gameId, gameName, questions, labelOf, results, tables }) => StatisticsExport` | Structured export, one entry per table, sorted by table number |
| `statisticsToCsv(data)` | `(StatisticsExport) => string` | The same data flat: one row per player, one column per question |
| `NumberSummary` | `{ min, avg, median, max: number }` | Key figures of numeric answers |
| `QuestionSummary` | Type | See below |
| `StatisticsExport` | Type | `game`, `questions` (id, label, type, scope) and `tables`; per-table answers sit on the table, per-player answers on its `players`, both keyed by question id |

`QuestionSummary` properties:

| Property | Type | Meaning |
|---|---|---|
| `answered` | `number` | Number of answers given |
| `counts` | `{ value: string; count: number }[]` | How often each value was given. Predefined values and yes/no keep their order and include zeros; free text is sorted by frequency, numbers always by value. |
| `numbers` | `NumberSummary \| null` | Only for integer/decimal questions with answers |

## How it works

In the CSV, per-table answers and the note repeat on each of the table's four
rows, so every row can be filtered on its own. Text starting with `=`, `+`,
`-` or `@` gets a leading `'`: player input would otherwise run as a formula
when the file is opened in a spreadsheet.

Covered by `npm run test:result-questions`.

## Used by

- [`lib/components/statistics/QuestionStatistics.tsx`](../components/statistics/QuestionStatistics.md)
