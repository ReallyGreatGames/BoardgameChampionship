# `lib/utils/player-results.ts`

[← lib/utils](README.md)

## Purpose

Resolves how one player did in one game from the raw table and result
collections. Shared by the player's start page and the admin's player sheet
so both always show the same numbers.

## Exports

| Export | Signature | Purpose |
|---|---|---|
| `findPlayerTable(tables, gameId, playerId)` | `(Table[], string, string) => Table \| null` | The table of `gameId` the player sits at. The game relation may be hydrated or a bare id (see [`resolveGameId`](../utils.md)). |
| `resolvePlayerGameResult(tables, results, gameId, playerId)` | `(Table[], Result[], string, string) => PlayerGameResult` | The player's table, seat, place, score and points for that game |
| `PlayerGameResultStatus` | `"none" \| "saved" \| "submitted"` | No result document, one that isn't submitted yet, or a final one |
| `PlayerGameResult` | Type | See below |

`PlayerGameResult` properties:

| Property | Type | Meaning |
|---|---|---|
| `table` | `Table \| null` | The player's table, `null` when they have none in this game |
| `seat` | `number` | Index in `table.players`, which also indexes the result arrays; `-1` without a table |
| `status` | `PlayerGameResultStatus` | State of the table's result |
| `placement` | `number \| null` | Entered place, also for unsubmitted results; `null` when blank |
| `score` | `number \| null` | Entered raw score, `null` when absent |
| `points` | `number \| null` | Tournament points via [`computeTablePoints`](placements.md); only for submitted results |

Covered by `npm run test:player-results`.

## Used by

- [`lib/utils/player-drawings.ts`](player-drawings.md)
- [`lib/hooks/useParticipantOverview.ts`](../hooks/useParticipantOverview.md)
- [`lib/components/results/PlayerResultsSheet.tsx`](../components/results/PlayerResultsSheet.md)
