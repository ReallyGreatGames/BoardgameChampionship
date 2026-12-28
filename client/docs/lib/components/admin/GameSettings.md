# `lib/components/admin/GameSettings.tsx`

[← lib/components/admin](README.md)

## Purpose

The one place for everything that is set up per game: schedule entry, default
timer and colors, rules, statistics questions and drawings.

## Exports

### `GameSettings(props: Props): JSX.Element`

| Prop | Type | Meaning |
|---|---|---|
| `gameId` | `string` | Game to configure |
| `game` | `ScheduledGame \| undefined` | Its schedule entries; a "not found" message is shown without them |
| `from` | `string \| undefined` | Where the page was opened from, kept in the origin of the screens it opens |
| `onBack` | `() => void` | Back button |
| `onGameIdChange` | `(gameId: string) => void` | The game now has another id, so the caller should show that one |

### Internal functions

| Function | Signature | Behavior |
|---|---|---|
| `open` | `(path: string, params?: string): void` | Opens a screen of this game with this page as its origin |
| `saveItem` | `(data: ScheduleFormData): Promise<void>` | Saves a schedule entry; throws on failure so the form stays open. Reports a changed game id if this was the game's only entry |
| `attachCreatedGame` | `(newId: string): Promise<void>` | Points all schedule entries of the game at the new `games` row |

## How it works

Timer, questions and the schedule entry open their existing modals in place.
Rules and existing photos open their own screens. A new options drawing opens
the editor directly instead of the type picker of
[`lottery-add`](../../../app/(pages)/(user)/lottery-add.md); photos are
uploaded from here. Taking a photo is hidden on web, as it is there.

Questions are stored on the `games` row, so they stay disabled until the timer
was saved once and that row exists.

## Used by

- [`GamesTab.tsx`](GamesTab.md)

## Related

- [`ScheduleItemModal`](../schedule/ScheduleItemModal.md), [`TimerSettingsModal`](../schedule/TimerSettingsModal.md), [`ResultQuestionsModal`](ResultQuestionsModal.md)
- [`useLotteryActions`](../../hooks/useLotteryActions.md)
