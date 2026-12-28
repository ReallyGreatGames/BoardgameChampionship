# `lib/components/schedule/useOpenGame.ts`

[← lib/components/schedule](README.md)

## Purpose

The "go to game" navigation shared by the schedule and the home page.

## Exports

### `useOpenGame(origin?: string): (gameId: string) => void`

`origin` is the page the game page's back button returns to; it defaults to
`/(pages)/(user)/schedule`. Returns a `useCallback`-stable opener. A player who
has both a team and a player record goes to `/game?gameId=…` through
[`goTo`](../../utils/navigation.md). Anyone else is sent to
`/(pages)/(team-player)/choose-your-character` first, with the `gameId`.

The default also applies when the schedule is embedded in the admin dashboard.

## Used by

- [`RunningNowCard.tsx`](RunningNowCard.md)
- [`ScheduleRow.tsx`](ScheduleRow.md)
- [`NowPlayingCard.tsx`](../home/NowPlayingCard.md), [`NextGameCard.tsx`](../home/NextGameCard.md) — with `/` as the origin
