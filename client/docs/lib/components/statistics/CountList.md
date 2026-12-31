# `lib/components/statistics/CountList.tsx`

[← lib/components/statistics](README.md)

## Purpose

All answers to a question with their counts, collapsed when there are many.

## Exports

### `CountList(props: Props): JSX.Element`

| Prop | Type | Meaning |
|---|---|---|
| `counts` | `{ value: string; count: number }[]` | Answers in display order |
| `total` | `number` | All answers to the question |
| `labelOf` | `(value: string) => string` | Display text of an answer |
| `hasChart` | `boolean` | A histogram is shown above, so the rows need no bars |

## How it works

With more than eight different answers a "Show all" button appears. Without a
chart the first eight rows stay visible (free text is sorted by frequency, so
these are the most common ones). With a chart all rows are hidden, because the
chart already gives the overview and the lowest eight numbers would not.

## Used by

- [`QuestionStatistics.tsx`](QuestionStatistics.md)
