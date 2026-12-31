# `lib/components/home/NowPlayingCard.tsx`

[← lib/components/home](README.md)

## Purpose

The home page's main card while a game is running: the game, the player's
table, the time left, what was drawn for the table, the seating with country
and team, and a button into the game page.

## Exports

### `NowPlayingCard({ match }: Props): JSX.Element`

| Prop | Type | Meaning |
|---|---|---|
| `match` | [`ParticipantMatch`](../../hooks/useParticipantOverview.md) | The running match |

"Open match" goes through [`useOpenGame("/")`](../schedule/useOpenGame.md), so
the game page's back button returns home.

## How it works

The countdown comes from [`useRoundCountdown`](../../hooks/useRoundCountdown.md)
and drives the time, its caption and the [`Badge`](../ui/Badge.md), so they
can't disagree. The badge checks paused first, then overtime. While paused the
time keeps showing the frozen remaining time.

The time uses `tabular-nums`, so its digits keep a constant width while it
ticks.

## Used by

- [`app/index.tsx`](../../../app/index.md)

## Related

- [`MatchFacts.tsx`](MatchFacts.md), [`Table.tsx`](../game/Table.md), [`DrawingResults.tsx`](../game/DrawingResults.md)
- [`NextGameCard.tsx`](NextGameCard.md) — the main card while no game is running
