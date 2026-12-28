# `lib/notifications/useMessageNotifications.ts`

[← lib/notifications](README.md)

## Purpose

Fires a local notification for players when a message of the day is
published while the app is running. A closed app gets nothing; that needs
real push notifications (#83).

## Exports

### `useMessageNotifications(enabled: boolean): void`

`enabled` — whether this device should be notified (signed in and not an
admin). Also triggers the one-time notification permission request.

## How it works

`seenRef` holds the `publishedAt` last seen. The first value after the store
is `initialized` only sets the baseline, so opening the app doesn't announce
a message that is already on the home page. Every later change notifies, also
when it arrives through the refetch after the app returns to the foreground.
Comparing values instead of comparing timestamps with the device clock keeps
this independent of clocks that are off. The baseline is tracked even while
`enabled` is false, so logging in doesn't announce an old message either.

## Used by

- [`lib/bootstrap/RealTimeStoreProvider.tsx`](../bootstrap/RealTimeStoreProvider.md)

## Related

- [`localNotify.ts`](localNotify.md)
