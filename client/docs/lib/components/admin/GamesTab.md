# `lib/components/admin/GamesTab.tsx`

[← lib/components/admin](README.md)

## Purpose

The dashboard's "Games" tab: every game with a summary of what is set up, or
the settings of the selected one.

## Exports

### `GamesTab(props: Props): JSX.Element`

| Prop | Type | Meaning |
|---|---|---|
| `gameId` | `string \| undefined` | Game to show; the list is shown without one |
| `from` | `string \| undefined` | Passed on to [`GameSettings`](GameSettings.md) |
| `onSelect` | `(gameId: string) => void` | A game was pressed, or its id changed |
| `onBack` | `() => void` | Leaves the settings page |

`GameRow` (internal) renders one game. It is its own component so that each
row can call [`useGameSetup`](../../hooks/useGameSetup.md).

## Used by

- [`app/(pages)/(admin)/admin/index.tsx`](../../../app/(pages)/(admin)/admin/index.md)
