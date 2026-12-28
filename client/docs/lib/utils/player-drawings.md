# `lib/utils/player-drawings.ts`

[← lib/utils](README.md)

## Purpose

Which drawing results matter to a player right now.

## Exports

### `listPlayerDrawings(input): PlayerDrawings[]`

Takes `{ schedules, tables, optionsRows, photos, playerId }` and returns one
entry per game that is running or still to come and has something to show, in
schedule order. Only the first two are returned, so drawings held in advance
for the whole day don't push the running match off the home page. Finished
games are left out. Options drawings count once the
player's own table has a result; photos count even without a table.

`PlayerDrawings` properties:

| Property | Type | Meaning |
|---|---|---|
| `gameId` | `string` | The game |
| `title` | `string` | Its schedule title, not localized yet |
| `tableNumber` | `number \| null` | The player's table |
| `results` | `{ id: string; name: string; options: LotteryOption[] }[]` | Per options drawing, the options drawn for that table; options deleted since are skipped |
| `photoIds` | `string[]` | File ids of the photos, newest first |

Covered by `npm run test:player-drawings`.

## Used by

- [`lib/components/home/DrawingResults.tsx`](../components/home/DrawingResults.md)
