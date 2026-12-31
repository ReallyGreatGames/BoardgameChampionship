# `lib/hooks/useGameSetup.ts`

[← lib/hooks](README.md)

## Purpose

What is already set up for one game, across the stores that hold it.

## Exports

### `useGameSetup(gameId: string): GameSetup`

| Property | Type | Meaning |
|---|---|---|
| `game` | `Game \| undefined` | The `games` row (default timer, colors); `undefined` until the timer was saved once |
| `ruleCount` | `number` | Rules of this game |
| `photoCount` | `number` | Drawing photos of this game |
| `optionsLotteries` | `OptionsLottery[]` | Options drawings, including ones not drawn yet |
| `questions` | `ResultQuestion[]` | Additional statistics questions |

## Used by

- [`lib/components/admin/GamesTab.tsx`](../components/admin/GamesTab.md), [`GameSettings.tsx`](../components/admin/GameSettings.md)
