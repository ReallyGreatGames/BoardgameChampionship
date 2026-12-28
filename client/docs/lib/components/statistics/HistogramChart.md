# `lib/components/statistics/HistogramChart.tsx`

[← lib/components/statistics](README.md)

## Purpose

Column chart of a [`Histogram`](../../utils/histogram.md).

## Exports

### `HistogramChart(props: Props): JSX.Element`

| Prop | Type | Meaning |
|---|---|---|
| `histogram` | `Histogram` | Columns to draw |
| `formatValue` | `(value: number) => string` | Formats the numbers on the axis |
| `accessibilityLabel` | `string` | Read by screen readers in place of the chart |

## How it works

Every column carries its count, so there is no vertical axis. In `"values"`
mode the numbers sit below the columns; in `"ranges"` mode they sit at the
column edges, because a column covers the range between two of them. At most
six numbers are labelled, so they don't overlap on a phone.

## Used by

- [`QuestionStatistics.tsx`](QuestionStatistics.md)
