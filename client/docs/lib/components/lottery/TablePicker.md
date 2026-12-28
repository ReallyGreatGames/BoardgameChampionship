# `lib/components/lottery/TablePicker.tsx`

[← lib/components/lottery](README.md)

## Purpose

A wrapping row of table buttons of which any number can be selected.

## Exports

### `TablePicker({ tables, selected, disabled, onToggle }: Props): JSX.Element`

| Prop | Type | Meaning |
|---|---|---|
| `tables` | `number[]` | Table numbers to show, in this order |
| `selected` | `number[]` | The selected ones |
| `disabled` | `number[]` (default `[]`) | Shown dimmed and not pressable |
| `onToggle` | `(table: number) => void` | Called with the pressed table |

## Used by

- [`TableRulesEditor.tsx`](TableRulesEditor.md)
- [`lottery-options-edit.tsx`](../../../app/(pages)/(user)/lottery-options-edit.md) — manual assignment
