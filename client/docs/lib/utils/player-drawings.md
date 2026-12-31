# `lib/utils/player-drawings.ts`

[← lib/utils](README.md)

## Purpose

What was drawn for a player in one game.

## Exports

### `resolvePlayerDrawings(input): PlayerDrawings | null`

Takes `{ gameId, playerId, tables, optionsRows, photos }`, where the last three
are the raw store collections. Returns the drawn options for the player's own
table plus the game's photos, or `null` when there is neither. Photos are
returned even while the player has no table.

`PlayerDrawings` properties:

| Property | Type | Meaning |
|---|---|---|
| `results` | `{ id: string; name: string; options: LotteryOption[] }[]` | Per options drawing, the options drawn for that table; options deleted since are skipped |
| `photoIds` | `string[]` | File ids of the game's drawing photos, newest first |

Covered by `npm run test:player-drawings`.

## Used by

- [`lib/components/game/DrawingResults.tsx`](../components/game/DrawingResults.md)
