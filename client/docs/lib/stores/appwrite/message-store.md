# `lib/stores/appwrite/message-store.ts`

[← lib/stores/appwrite](README.md)

## Purpose

Zustand store for the `message_of_the_day` collection
([`MessageOfTheDay`](../../models/message-of-the-day.md)).

## Exports

### `useMessageStore` (zustand hook)

| State/Method | Purpose |
|---|---|
| `collection: MessageOfTheDay[]` | Zero or one message |
| `initialized: boolean` | `true` once the first fetch has settled; lets [`useMessageNotifications`](../../notifications/useMessageNotifications.md) tell the initial load apart from a new message |
| `init(): Promise<void>` | Loads the collection, then sets `initialized` |
| `publish(text: string, expiresAt: string \| null): Promise<boolean>` | Writes the message with a fresh `publishedAt`: updates the existing row, or creates it as `MESSAGE_ROW_ID`. Returns whether it succeeded. |
| `clear(): Promise<boolean>` | Deletes the message; returns whether it succeeded |

## Used by

- [`lib/hooks/useMessageOfTheDay.ts`](../../hooks/useMessageOfTheDay.md)
- [`lib/notifications/useMessageNotifications.ts`](../../notifications/useMessageNotifications.md)
- [`lib/components/admin/MessageTab.tsx`](../../components/admin/MessageTab.md)
- [`lib/bootstrap/RealTimeStoreProvider.tsx`](../../bootstrap/RealTimeStoreProvider.md), `CacheProvider.tsx` (last message stays visible offline)
