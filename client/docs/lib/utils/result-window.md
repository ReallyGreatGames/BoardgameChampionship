# `lib/utils/result-window.ts`

[← lib/utils](README.md)

## Purpose

Decides whether players may enter, sign and submit results for a game,
based only on the schedule.

## Exports

| Export | Signature | Purpose |
|---|---|---|
| `gameAcceptsResults(schedule, gameId)` | `(readonly Pick<Schedule, "gameId" \| "sortIndex" \| "isActive" \| "isFinished">[], string \| null \| undefined) => boolean` | `true` when any schedule item playing `gameId` is active, finished, or sorted before the active item; `false` for a missing or unknown id |

## How it works

The position check exists because `isFinished` alone isn't enough: an admin
can activate a later item without the earlier one ever being flagged
finished. The active item may be a break without a `gameId` — it still
closes nothing and keeps every game before it open. A game played in several
schedule slots is open as soon as one of them qualifies.

Covered by `npm run test:result-window`.

## Used by

- [`lib/hooks/useGameScheduleInfo.ts`](../hooks/useGameScheduleInfo.md)
