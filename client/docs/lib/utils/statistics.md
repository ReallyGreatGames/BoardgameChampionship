# `lib/utils/statistics.ts`

[← lib/utils](README.md)

## Purpose

Computes per-seat statistics across all submitted results of a game.

## Exports

| Export | Signature | Purpose |
|---|---|---|
| `computeSeatStats(results, gameId, playerCount?)` | `(Result[], string, number?) => SeatStats[]` | Win rate, placement distribution, and score statistics per seat |
| `SeatStats` | Type | `{ seat, matches, wins, winRate, placementCounts, placementRates, scores, minScore, maxScore, avgScore, medianScore, stdDevScore }` |

`SeatStats` properties:

| Property | Type | Meaning |
|---|---|---|
| `seat` | `number` | 0-based seat index this row summarizes |
| `matches` | `number` | Count of submitted results with a valid placement recorded for this seat |
| `wins` | `number` | Count of those matches where this seat placed 1st (ties all count) |
| `winRate` | `number \| null` | `wins / matches`, or `null` if `matches` is 0 |
| `placementCounts` | `number[]` | Histogram of raw placements for this seat, index `i` = count of `(i+1)`-th place finishes |
| `placementRates` | `(number \| null)[]` | `placementCounts` normalized to a fraction of `matches` (`null` entries if `matches` is 0) |
| `scores` | `number[]` | Every valid numeric score recorded for this seat, in result order |
| `minScore` / `maxScore` | `number \| null` | Lowest/highest of `scores`, `null` if empty |
| `avgScore` | `number \| null` | Mean of `scores`, `null` if empty |
| `medianScore` | `number \| null` | Median of `scores`, `null` if empty |
| `stdDevScore` | `number \| null` | Population standard deviation of `scores`, `null` if empty |

## How it works

### `computeSeatStats`

Only considers submitted (`submitted: true`) results for the given game.
For each seat: win rate (a tied first place counts as a win for **every**
tied seat), placement distribution, and min/max/average/median/standard
deviation of scores (only over rounds with a valid number).

## Used by

- [`lib/components/admin/StatisticsTab.tsx`](../components/admin/StatisticsTab.md)
- [`lib/components/statistics/SeatCard.tsx`](../components/statistics/SeatCard.md)

## Related

- [`lib/models/result.ts`](../models/result.md)
