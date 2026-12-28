# `lib/components/game/Table.tsx`

[← lib/components/game](README.md)

## Purpose

Shows the table seating for a game — but only the one table the current
player is actually seated at; renders nothing if the player has no table
for this game.

## Exports

### `Table({ gameId, showTableNumber }: { gameId: string; showTableNumber?: boolean }): JSX.Element | null`

| Prop | Type | Meaning |
|---|---|---|
| `gameId` | `string` | The `$id` of the game whose table the current player should be shown for. |
| `showTableNumber` | `boolean?` | When `true` (default) the table's `tableNumber` is passed to `GameSeatingList`, which shows it as a prominent "Table {n}" chip next to the heading; when `false` no chip is shown. |

Renders the seating card (via [`GameSeatingList`](GameSeatingList.md)) for the current player's table in this game, or `null` if the player isn't seated at any table for it. Not exported as a named type — the prop object is inlined in the function signature.

## How it works

Finds the table via [`useTableStore`](../../stores/appwrite/table-store.md)
where `game.$id === gameId` (handling `t.game` as either a hydrated object
or bare id string) **and** the current player
([`usePlayer`](../../bootstrap/PlayerProvider.md)) is in that table's
`players`. Renders `null` if no such table exists — this is a "your table"
widget, not a general table browser.

The card shows the table number chip by default because the schedule
consumers show it nowhere else; the home page's cards already print the table
in their own header, so they pass `showTableNumber={false}` to avoid saying
it twice.

## Used by

- [`lib/components/schedule/ScheduleRow.tsx`](../schedule/ScheduleRow.md) — inside an expanded schedule entry
- [`lib/components/schedule/RunningNowCard.tsx`](../schedule/RunningNowCard.md) — inside the running item's card
- [`lib/components/home/NowPlayingCard.tsx`](../home/NowPlayingCard.md), [`NextGameCard.tsx`](../home/NextGameCard.md) — with `showTableNumber={false}`

## Related

- [`GameSeatingList.tsx`](GameSeatingList.md) — the richer seating card used on the game page, showing seat tiles, country and team per player
