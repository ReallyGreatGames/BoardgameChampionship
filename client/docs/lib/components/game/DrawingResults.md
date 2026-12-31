# `lib/components/game/DrawingResults.tsx`

[← lib/components/game](README.md)

## Purpose

Shows a player what was drawn for their table in one game, so they don't have
to look for it behind the "Drawings" button.

## Exports

### `DrawingResults({ gameId }: Props): JSX.Element | null`

| Prop | Type | Meaning |
|---|---|---|
| `gameId` | `string` | The game whose drawings are shown |

Renders one box with each drawing's name as the headline and the drawn options
below, plus the newest photo and the number of photos. It is display-only; the
full drawings page is reached from the game page's "Drawings" button. Renders
`null` when
[`resolvePlayerDrawings`](../../utils/player-drawings.md) finds nothing or the
`lottery` feature is off.

## How it works

Reads the table and drawing stores itself, so a result appears as soon as it is
drawn. Only the newest photo is loaded, to save data on the venue's network.

## Used by

- [`lib/components/home/NowPlayingCard.tsx`](../home/NowPlayingCard.md)
- [`lib/components/home/NextGameCard.tsx`](../home/NextGameCard.md)
- [`app/(pages)/(user)/game.tsx`](../../../app/(pages)/(user)/game.md)
