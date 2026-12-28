# `lib/components/home/MatchFacts.tsx`

[← lib/components/home](README.md)

## Purpose

Where a player has to be: the table number as the largest text on the home
page, and the round.

## Exports

### `MatchFacts({ tableNumber, round }: Props): JSX.Element`

| Prop | Type | Meaning |
|---|---|---|
| `tableNumber` | `number \| null` | The player's table; `null` shows "table to be announced" |
| `round` | `number` | 1-based round number |

## Used by

- [`NowPlayingCard.tsx`](NowPlayingCard.md)
- [`NextGameCard.tsx`](NextGameCard.md)
