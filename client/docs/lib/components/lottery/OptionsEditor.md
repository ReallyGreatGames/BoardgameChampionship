# `lib/components/lottery/OptionsEditor.tsx`

[← lib/components/lottery](README.md)

## Purpose

The options of a drawing as a list of single lines, of which one at a time
opens to edit its title, description, weight and maximum per table.

## Exports

### `emptyOption(): LotteryOption`

A blank option with a fresh id, weight 1 and maximum 1.

### `OptionsEditor({ options, onChange, onRemove }: Props): JSX.Element`

| Prop | Type | Meaning |
|---|---|---|
| `options` | [`LotteryOption[]`](../../models/options-lottery.md) | The options being edited |
| `onChange` | `(options: LotteryOption[]) => void` | Called with the new list on every edit |
| `onRemove` | `(id: string) => void` | Remove was pressed; the page decides whether it is allowed |

## How it works

A new option opens right away, and so does the first one without a title when
the tab is opened. Options that can't be saved have a red border, so they can
be found while closed. `title` and `description` hold the German text, or the
English one if it is missing, as the fallback for older clients.

## Used by

- [`lottery-options-edit.tsx`](../../../app/(pages)/(user)/lottery-options-edit.md)
