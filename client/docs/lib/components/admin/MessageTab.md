# `lib/components/admin/MessageTab.tsx`

[← lib/components/admin](README.md)

## Purpose

Admin tab to publish, replace and clear the message of the day.

## Exports

### `MessageTab(): JSX.Element`

No props. Shows the current message with its times, and a form with a German
and an English text (one is enough) and how long it stays visible.

### Internal handlers

| Function | Behavior |
|---|---|
| `handlePublish(): Promise<void>` | Publishes through [`useMessageStore`](../../stores/appwrite/message-store.md) without a confirmation, since speed is the point, and resets the form only on success. |
| `handleClear(): Promise<void>` | Deletes the message after a confirmation. |

## How it works

Visibility is picked as a duration (`DURATIONS`, in minutes, `0` = until
cleared) instead of a date and time, which is faster during an event.

## Used by

- [`app/(pages)/(admin)/admin/index.tsx`](../../../app/(pages)/(admin)/admin/index.md)

## Related

- [`Button`](../ui/Button.md), [`ChipGroup`](../ui/ChipGroup.md), [`Dialog`](../ui/Dialog.md), [`FormField`](../ui/FormField.md)
