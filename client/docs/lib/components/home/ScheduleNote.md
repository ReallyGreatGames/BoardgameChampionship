# `lib/components/home/ScheduleNote.tsx`

[← lib/components/home](README.md)

## Purpose

A schedule item that isn't a game, such as a break, as plain text without a card.

## Exports

### `ScheduleNote({ label, item }: Props): JSX.Element`

| Prop | Type | Meaning |
|---|---|---|
| `label` | `string` | Small line above the title, e.g. "Now" |
| `item` | [`Schedule`](../../models/schedule.md) | The item whose title and planned duration are shown |

## Used by

- [`app/index.tsx`](../../../app/index.md)
