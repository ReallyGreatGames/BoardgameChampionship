# `lib/components/admin/SettingsRow.tsx`

[← lib/components/admin](README.md)

## Purpose

Pressable row with an icon, a title and a summary of the current state.

## Exports

### `SettingsRow(props: Props): JSX.Element`

| Prop | Type | Meaning |
|---|---|---|
| `icon` | Ionicons name | Leading icon |
| `title` | `string` | What the row opens |
| `summary` | `string` | What is currently set |
| `onPress` | `() => void` | Opens it |
| `disabled` | `boolean` (default `false`) | Greys the row out |

## Used by

- [`GamesTab.tsx`](GamesTab.md), [`GameSettings.tsx`](GameSettings.md)
