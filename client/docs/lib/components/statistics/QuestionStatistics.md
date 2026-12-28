# `lib/components/statistics/QuestionStatistics.tsx`

[← lib/components/statistics](README.md)

## Purpose

Statistics-tab section for a game's additional questions: a summary per
question, the button to edit the questions, and the CSV/JSON download.

## Exports

### `QuestionStatistics(props: Props): JSX.Element`

| Prop | Type | Meaning |
|---|---|---|
| `gameId` | `string` | Game to show |
| `gameName` | `string` | Used for the editor title and the file name |

## How it works

Rendered outside [`StatisticsTab`](../admin/StatisticsTab.md)'s "no results"
gate, because questions are set up before the first result exists. The
downloads work without questions too (places, scores and notes) and are
disabled until a result has been submitted. The CSV starts with a UTF-8 byte
order mark so Excel reads umlauts correctly.

## Used by

- [`lib/components/admin/StatisticsTab.tsx`](../admin/StatisticsTab.md)

## Related

- [`result-question-stats.ts`](../../utils/result-question-stats.md), [`save-text-file.ts`](../../utils/save-text-file.md)
- [`ResultQuestionsModal`](../admin/ResultQuestionsModal.md)
