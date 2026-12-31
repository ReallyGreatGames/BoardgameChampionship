# `lib/components/lottery/DrawTab.tsx`

[← lib/components/lottery](README.md)

## Purpose

Everything that is done with a finished drawing during the event: pull, show or
delete the results, and assign results by hand.

## Exports

### `DrawTab({ instance, tableNumbers, isSaved, onShowResults }: Props): JSX.Element`

| Prop | Type | Meaning |
|---|---|---|
| `instance` | [`OptionsLottery`](../../models/options-lottery.md) | The saved drawing |
| `tableNumbers` | `number[]` | The game's tables; without any, nothing can be pulled |
| `isSaved` | `boolean` | `false` disables pulling and explains why |
| `onShowResults` | `() => void` | Opens the full-screen results |

## How it works

Works only with the saved `instance`, never with edits from the other tabs, so
a draw can't silently ignore a change that wasn't saved.

Selecting the first table loads its current result as the starting point for a
manual assignment; further tables keep the choice as it is. Pulling again and
deleting the results ask for confirmation.

## Used by

- [`lottery-options-edit.tsx`](../../../app/(pages)/(user)/lottery-options-edit.md)
