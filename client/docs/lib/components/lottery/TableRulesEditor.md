# `lib/components/lottery/TableRulesEditor.tsx`

[← lib/components/lottery](README.md)

## Purpose

The "Table rules" tab of the options-lottery editor: tables that aren't
drawn, always get a fixed result, or are drawn with their own weights.

## Exports

### `TableRulesEditor({ rules, options, pullsPerTable, tableNumbers, onChange }: Props): JSX.Element`

| Prop | Type | Meaning |
|---|---|---|
| `rules` | [`LotteryTableRule[]`](../../models/options-lottery.md) | The rules being edited |
| `options` | `LotteryOption[]` | The option pool as currently edited, for fixed results and weights |
| `pullsPerTable` | `number` | Size of a fixed result |
| `tableNumbers` | `number[]` | The game's tables; without any, no rule can be added |
| `onChange` | `(rules: LotteryTableRule[]) => void` | Called with the new list; nothing is saved here |

## How it works

- Each rule is one line with its tables and effect; one at a time opens for
  editing. A new rule opens right away, and so does the first incomplete one when
  the tab is opened. Incomplete rules have a red border.
- A table that belongs to another rule is disabled, so no table gets two.
- A rule also shows tables the game no longer has, so they can be deselected.
- Switching a rule's kind keeps its fixed result and weights, so switching back
  loses nothing.
- Weights start at the option's normal weight.

## Used by

- [`lottery-options-edit.tsx`](../../../app/(pages)/(user)/lottery-options-edit.md)
