# `lib/components/admin/ResultQuestionsModal.tsx`

[← lib/components/admin](README.md)

## Purpose

Bottom sheet to add, edit, reorder and remove a game's additional statistics
questions.

## Exports

### `ResultQuestionsModal(props: Props): JSX.Element`

| Prop | Type | Meaning |
|---|---|---|
| `gameId` | `string` | The `games` row to update |
| `gameName` | `string` | Shown in the title |
| `questions` | `ResultQuestion[]` | Questions to start from |
| `onClose` | `() => void` | Called on dismiss and after a successful save |

## How it works

Always visible while mounted; the parent mounts it on open, so the local
drafts are seeded once and a realtime update can't overwrite an edit in
progress. Options are edited as text, one per line (a comma would clash with
decimal values), and normalized by
[`normalizeOptions`](../../utils/result-questions.md) on save. Saving
requires a label in at least one language and options that fit the type.

Removing a question asks for confirmation (`RemoveQuestionButton`, internal).
The editor mounts its own [`DialogProvider`](../ui/Dialog.md) for that: the
app-wide one renders its modal outside this sheet, and iOS doesn't reliably
present it while the sheet is open.

## Used by

- [`GameSettings.tsx`](GameSettings.md)
