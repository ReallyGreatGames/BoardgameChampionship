# `lib/components/home/DrawingResults.tsx`

[← lib/components/home](README.md)

## Purpose

Shows players the drawing results for their table on the home page, so they
don't have to look for them behind the game's "Drawings" button.

## Exports

### `DrawingResults(): JSX.Element | null`

No props. Renders one card per entry of
[`listPlayerDrawings`](../../utils/player-drawings.md): the drawn options, and
the newest photo with the number of photos. Pressing a card opens
[`lottery.tsx`](../../../app/(pages)/(user)/lottery.md) with home as the
origin. Renders `null` without results or when the `lottery` feature is off.

## How it works

Upcoming games are included because drawings are often held before the game is
started. Only the newest photo is loaded, to save data on the venue's network.

## Used by

- [`app/index.tsx`](../../../app/index.md)
