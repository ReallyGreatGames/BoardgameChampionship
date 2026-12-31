# `lib/models/message-of-the-day.ts`

[← lib/models](README.md)

## Purpose

The one message admins can show to all players on the home page. Backend
setup: [`backend-schema.md`](../../backend-schema.md).

## Exports

### `MessageOfTheDay`

| Property | Type | Meaning |
|---|---|---|
| `text` | `string` | Message in German and/or English, encoded by `writeLocalizedText` (`lib/i18n/content.ts`) |
| `publishedAt` | `string` | ISO timestamp of the last publish; identifies a publish, since replacing a message reuses the row |
| `expiresAt` | `string \| null` (optional) | ISO timestamp after which it is hidden; empty means until cleared |

### `MESSAGE_ROW_ID`

`"current"` — the fixed document id, so there is never more than one message.

## Used by

- [`lib/stores/appwrite/message-store.ts`](../stores/appwrite/message-store.md)
- [`lib/hooks/useMessageOfTheDay.ts`](../hooks/useMessageOfTheDay.md)
- [`lib/utils/message-of-the-day.ts`](../utils/message-of-the-day.md)
