# `lib/components/home/MessageBanner.tsx`

[← lib/components/home](README.md)

## Purpose

Highlighted card at the top of the home page with the message of the day and
the time it was published.

## Exports

### `MessageBanner(): JSX.Element | null`

No props. Reads the message from
[`useMessageOfTheDay`](../../hooks/useMessageOfTheDay.md) and shows it in the
app language, falling back to the other one. Renders `null` without an
active message, so it takes no space.

## Used by

- [`app/index.tsx`](../../../app/index.md)
