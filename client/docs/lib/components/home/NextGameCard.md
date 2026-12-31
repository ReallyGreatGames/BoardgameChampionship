# `lib/components/home/NextGameCard.tsx`

[← lib/components/home](README.md)

## Purpose

The player's next game on the home page, including what was already drawn for it.

## Exports

### `NextGameCard({ entry, isMain }: Props): JSX.Element`

| Prop | Type | Meaning |
|---|---|---|
| `entry` | [`ParticipantGameEntry`](../../hooks/useParticipantOverview.md) | The next game from this player's perspective |
| `isMain` | `boolean` | `true` while no game is running: rendered as the page's main card with [`MatchFacts`](MatchFacts.md), the seating ([`Table`](../game/Table.md)) and an "open match" button. `false`: a quiet card whose title row (game and table) opens the game |

Both forms contain [`DrawingResults`](../game/DrawingResults.md) and open the
game through [`useOpenGame("/")`](../schedule/useOpenGame.md). In the quiet form
only the title row is pressable, so pressing the drawing results does nothing.

## Used by

- [`app/index.tsx`](../../../app/index.md)
