# `lib/components/statistics/CountBar.tsx`

[← lib/components/statistics](README.md)

## Purpose

One answer with its count and share, optionally with a bar.

## Exports

### `CountBar(props: Props): JSX.Element`

| Prop | Type | Meaning |
|---|---|---|
| `label` | `string` | The answer |
| `count` | `number` | How often it was given |
| `total` | `number` | All answers to the question; a full-width bar means all of them |
| `showBar` | `boolean` | Whether to draw the bar below the text |

## Used by

- [`QuestionStatistics.tsx`](QuestionStatistics.md)
