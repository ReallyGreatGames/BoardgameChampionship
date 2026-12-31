# `lib/components/statistics/QuestionStatistics.tsx`

[← lib/components/statistics](README.md)

## Purpose

Statistics-tab section for a game's additional questions: a summary per
question, the link to the game's settings where questions are edited, and the CSV/JSON download.

## Exports

### `QuestionStatistics(props: Props): JSX.Element`

| Prop | Type | Meaning |
|---|---|---|
| `gameId` | `string` | Game to show |
| `gameName` | `string` | Used for the file name |
| `onEdit` | `() => void` | Opens the game's settings |

## How it works

Rendered outside [`StatisticsTab`](../admin/StatisticsTab.md)'s "no results"
gate, so the link is there before the first result exists. The
downloads work without questions too (places, scores and notes) and are
disabled until a result has been submitted. The CSV starts with a UTF-8 byte
order mark so Excel reads umlauts correctly.

Free numbers get a [`HistogramChart`](HistogramChart.md) above the exact
counts. Yes/no, text and predefined values have no number scale, so each
answer gets a bar in the [`CountList`](CountList.md) instead; so do free numbers
while only one value was entered.

## Used by

- [`lib/components/admin/StatisticsTab.tsx`](../admin/StatisticsTab.md)

## Related

- [`histogram.ts`](../../utils/histogram.md)
- [`result-question-stats.ts`](../../utils/result-question-stats.md), [`save-text-file.ts`](../../utils/save-text-file.md)
- [`GameSettings`](../admin/GameSettings.md)
