# `lib/components/home/PlayerScoreSummary.tsx`

[← lib/components/home](README.md)

## Purpose

The player's total points and number of finished games in one line, which
expands to the list of all games ([`PlayerGameList`](PlayerGameList.md)).

## Exports

### `PlayerScoreSummary(props: Props): JSX.Element`

| Prop | Type | Meaning |
|---|---|---|
| `entries` | [`ParticipantGameEntry[]`](../../hooks/useParticipantOverview.md) | Every game of the tournament, passed on to the list |
| `totalPoints` | `number` | Points earned so far |
| `playedCount` | `number` | Games finished, excluding the one being played |
| `totalCount` | `number` | Total number of games |
| `openByDefault` | `boolean` | Whether the list is open until the player presses the line |

## How it works

`toggled` stays `null` until the player presses the line, so the list still
opens by itself when `openByDefault` changes after the last game, but never
overrides the player's own choice.

Points can be fractional on ties, so they go through
[`formatPoints`](../../utils.md).

## Used by

- [`app/index.tsx`](../../../app/index.md)
