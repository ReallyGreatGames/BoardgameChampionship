# `lib/utils/histogram.ts`

[← lib/utils](README.md)

## Purpose

Groups entered numbers into the columns of a histogram.

## Exports

| Export | Signature | Purpose |
|---|---|---|
| `Histogram` | `{ mode: "values" \| "ranges"; step: number; columns: { start: number; count: number }[] }` | `"values"`: one column per whole number. `"ranges"`: a column covers `start` up to, but not including, `start + step`. |
| `buildHistogram` | `(counts: readonly { value: string; count: number }[], integers: boolean): Histogram \| null` | Columns for the given value counts; `null` with fewer than two different values, where a chart would show nothing |

## How it works

Tries the steps 1, 2, 5, 10, 20, … (for decimals starting at a matching
fraction) and takes the first that needs at most 12 columns, which still fit
on a phone. Columns without answers are kept, so gaps and outliers stay
visible. Results are rounded to 12 digits because sums like `0.1 + 0.2` would
otherwise put a value in the wrong column.

Covered by `npm run test:result-questions`.

## Used by

- [`lib/components/statistics/QuestionStatistics.tsx`](../components/statistics/QuestionStatistics.md)
- [`lib/components/statistics/HistogramChart.tsx`](../components/statistics/HistogramChart.md) — the `Histogram` type
