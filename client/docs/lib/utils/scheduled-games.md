# `lib/utils/scheduled-games.ts`

[← lib/utils](README.md)

## Purpose

The tournament's games as listed on the schedule, and the link to a game's
settings.

## Exports

| Export | Signature | Purpose |
|---|---|---|
| `ScheduledGame` | `{ gameId: string; title: string; icon?: string; items: Schedule[] }` | One game. `title`/`icon` come from its first schedule item, `items` holds all of them in schedule order. |
| `listScheduledGames` | `(schedules: Schedule[], language: string): ScheduledGame[]` | One entry per distinct `gameId` in schedule order, titles in `language`. Items without a `gameId` are skipped. |
| `gameSettingsHref` | `(gameId: string, from?: string): string` | `/admin` URL that opens the game's settings. `from` is where its back button leads: a dashboard tab key or a route starting with `/`. |

## Used by

- [`app/(pages)/(admin)/admin/index.tsx`](../../app/(pages)/(admin)/admin/index.md) — reads the URL that `gameSettingsHref` builds
- [`lib/components/admin/GamesTab.tsx`](../components/admin/GamesTab.md), [`GameSettings.tsx`](../components/admin/GameSettings.md)
- [`lib/components/schedule/Schedule.tsx`](../components/schedule/Schedule.md)
