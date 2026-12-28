# `lib/components/lottery/OptionPicker.tsx`

[← lib/components/lottery](README.md)

## Purpose

Lets an admin put together one table's result by hand.

## Exports

### `OptionPicker({ options, total, value, onChange }: Props): JSX.Element`

| Prop | Type | Meaning |
|---|---|---|
| `options` | [`LotteryOption[]`](../../models/options-lottery.md) | The options to choose from |
| `total` | `number` | How many have to be chosen (pulls per table) |
| `value` | `string[]` | Chosen option ids; an id can occur several times |
| `onChange` | `(optionIds: string[]) => void` | Called with the new choice |

Pressing an option adds it once more while `maxPerTable` and `total` allow it,
otherwise it takes one away.

## Used by

- [`TableRulesEditor.tsx`](TableRulesEditor.md) — fixed results
- [`lottery-options-edit.tsx`](../../../app/(pages)/(user)/lottery-options-edit.md) — manual assignment
