# `lib/components/schedule/ScheduleItemModal.tsx`

[← lib/components/schedule](README.md)

## Purpose

Add/edit modal for a single [`Schedule`](../../models/schedule.md) item.

## Exports

| Export | Signature | Purpose |
|---|---|---|
| `ScheduleItemModal` (component) | `ScheduleItemModal({ visible, item?, nextSortIndex, onClose, onSave, onGameSettings? }: Props): JSX` | Bottom-sheet add/edit form for a schedule item: title, icon, duration, description, game id, and a user-change toggle, plus a footer link to the settings of that item's game. No start-time field — items are admin-paced, not scheduled to a clock time. |
| `ScheduleFormData` | `type ScheduleFormData = Omit<Schedule, keyof Models.Document>` | The shape passed to `onSave` — a `Schedule` stripped of Appwrite's `Models.Document` fields. |

### Props (`Props`)

| Prop | Type | Meaning |
|---|---|---|
| `visible` | `boolean` | Whether the sheet is shown; also gates the form-reset effect. |
| `item` | `Schedule \| undefined` | The item being edited, or `undefined` to add a new one. |
| `nextSortIndex` | `number` | The `sortIndex` assigned to a newly created item (ignored when editing). |
| `onClose` | `() => void` | Dismisses the sheet, called both on cancel and after a successful save. |
| `onSave` | `(data: ScheduleFormData) => Promise<void>` | Called with the built payload on save; awaited, with failures shown via `Alert`. |
| `onGameSettings` | `((gameId: string) => void) \| undefined` | Called by the footer's "Game settings" button. The button only shows with this prop and when the edited item has a saved `gameId`. |

### Internal functions

| Function | Signature | Behavior |
|---|---|---|
| `isValidDuration` | `isValidDuration(v: string): boolean` | Module-level helper. True if `v` parses to a positive integer. |
| `handleSave` | `handleSave(): Promise<void>` | No-ops if invalid or already saving. Otherwise builds the `ScheduleFormData` payload (trimmed title/description/gameId, parsed duration, `startTimePlanned` carried over unchanged from `item` (or `""` for a new item — see "How it works"), and `sortIndex`/`isActive`/`isFinished` carried over from `item` when editing or defaulted for a new item) and awaits `onSave`, closing on success or alerting on failure. Always clears `saving` in `finally`. |
| `IconPicker` (local component) | `IconPicker({ value: string, onChange: (name: string) => void }): JSX` | Horizontal scroll row of icon chips built from the fixed `SCHEDULE_ICONS` list (trophy, dice, pause/break, info, document); tapping a chip calls `onChange` with its icon name. |

### Derived values

| Value | Type | Computed as |
|---|---|---|
| `durValid` | `boolean` | `isValidDuration(duration)`. |
| `isValid` | `boolean` | `title` non-blank AND `icon` chosen AND `durValid` — gates the save button. |

## How it works

Local form state (`title`, `icon`, `duration`, `description`, `gameId`,
`allowUserChange`) is (re)initialized from `item` (or blanked) whenever the
modal opens (`visible` changes to `true`). `IconPicker` (local helper)
offers a fixed set of icons (trophy, dice, pause, info, document).

Validation: `title` non-empty, `icon` chosen, `duration` a positive integer
(`isValidDuration`) — the duration field's error only shows after it has
been blurred at least once, same blur-then-clear-on-fix UX pattern as
[`useDurationRoundFields`](../../hooks/useDurationRoundFields.md) (though
this form implements it inline rather than via that shared hook, since it
has different fields).

There is no start-time field — items are admin-paced (started by an admin
action) rather than scheduled to a clock time. `Schedule` still carries a
`startTimePlanned` string (needed by
[`useRoundCountdown`](../../hooks/useRoundCountdown.md)'s live countdown),
but this modal never lets an admin set it: `handleSave` carries over
`item?.startTimePlanned` unchanged when editing, and sends `""` for a new
item. It is instead recorded automatically by
[`Schedule.tsx`](Schedule.md)'s `handleSetActive`/`handleRestart` the
instant an item actually goes active.

New items always get `sortIndex: nextSortIndex`, `isActive: false`,
`isFinished: false`.

## Used by

- [`lib/components/schedule/Schedule.tsx`](Schedule.md)
- [`lib/components/admin/GameSettings.tsx`](../admin/GameSettings.md) — without the settings link
