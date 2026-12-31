# `lib/hooks/useMessageOfTheDay.ts`

[← lib/hooks](README.md)

## Purpose

The message of the day that should be visible right now.

## Exports

### `useMessageOfTheDay(): MessageOfTheDay | null`

Returns the current [`MessageOfTheDay`](../models/message-of-the-day.md), or
`null` when there is none or it has expired.

## How it works

Nothing changes in the store when a message expires, so the hook arms a
timeout for the expiry and re-renders then. The delay is capped at the
largest value `setTimeout` accepts; a longer one would fire immediately. When
the capped timeout fires, the new `now` re-arms it.

## Used by

- [`lib/components/home/MessageBanner.tsx`](../components/home/MessageBanner.md)
- [`lib/components/admin/MessageTab.tsx`](../components/admin/MessageTab.md)
