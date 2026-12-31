# `lib/utils/message-of-the-day.ts`

[← lib/utils](README.md)

## Purpose

Pure rules for which message counts and how long it is visible.

## Exports

| Export | Signature | Purpose |
|---|---|---|
| `latestMessage(messages)` | `<T>(readonly T[]) => T \| null` | The message with the newest `publishedAt`, `null` for an empty list |
| `isMessageActive(message, now)` | `(MessageTimes, number) => boolean` | `true` without an expiry or while it lies after `now` (ms) |
| `expiryFromMinutes(minutes, now)` | `(number, number) => string \| null` | ISO timestamp `minutes` after `now`; `null` (no expiry) for `0` |

Covered by `npm run test:message-of-the-day`.

## Used by

- [`lib/hooks/useMessageOfTheDay.ts`](../hooks/useMessageOfTheDay.md)
- [`lib/notifications/useMessageNotifications.ts`](../notifications/useMessageNotifications.md)
- [`lib/components/admin/MessageTab.tsx`](../components/admin/MessageTab.md)
