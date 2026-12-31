# `lib/components/ui/TabBar.tsx`

[← lib/components/ui](README.md)

## Purpose

A row of tabs with icon and label, the main navigation within a page.

## Exports

### `type TabItem<T extends string>`

| Property | Type | Meaning |
|---|---|---|
| `key` | `T` | Identifies the tab |
| `label` | `string` | Translated label |
| `icon` | Ionicons name | Icon next to or above the label |
| `disabled?` | `boolean` | Not pressable, and dimmed unless it is the active tab |
| `hasError?` | `boolean` | Shows a red dot on the icon |

### `TabBar<T>({ tabs, active, onChange }: Props<T>): JSX.Element`

| Prop | Type | Meaning |
|---|---|---|
| `tabs` | `TabItem<T>[]` | The tabs in display order |
| `active` | `T` | Key of the open tab |
| `onChange` | `(key: T) => void` | Called with the pressed tab's key |

## How it works

Below `ui.breakpointTablet` the tabs share the full width with the icon above
the label, so four fit on a phone without scrolling. The open tab is announced
through `aria-selected`, because React Native Web ignores
`accessibilityState.selected`.

## Used by

- [`lib/components/admin/AdminTabBar.tsx`](../admin/AdminTabBar.md)
- [`lottery-options-edit.tsx`](../../../app/(pages)/(user)/lottery-options-edit.md)
