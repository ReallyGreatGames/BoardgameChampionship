# `lib/components/results/PlayerResultsSheet.tsx`

[← lib/components/results](README.md)

## Purpose

Bottom sheet for admins showing one player's whole tournament as a table:
game, table, place, game score and tournament points earned, with a total row.

## Exports

### `PlayerResultsSheet(props: Props): JSX.Element`

| Prop | Type | Meaning |
|---|---|---|
| `player` | `Player \| null` | The player to show; `null` keeps the sheet closed. |
| `onClose` | `() => void` | Called by the close buttons, the backdrop and the system back action; the parent clears `player`. |

## How it works

`rows` has one entry per schedule item with a `gameId`, in schedule order,
resolved through [`resolvePlayerGameResult`](../../utils/player-results.md).

Unlike the player's own start page, a result that is saved but not submitted
shows its place and score here, labelled "Not submitted" and without points.
It never counts towards the total. The table's width is capped so that on
desktop the points stay next to the score instead of at the far edge.

## Used by

- [`lib/components/admin/RankingsTab.tsx`](../admin/RankingsTab.md)
- [`lib/components/results/ResultsAdminTab.tsx`](ResultsAdminTab.md)

## Related

- [`lib/components/ui/BottomSheet.tsx`](../ui/BottomSheet.md), [`Button.tsx`](../ui/Button.md), [`EmptyState.tsx`](../ui/EmptyState.md)
