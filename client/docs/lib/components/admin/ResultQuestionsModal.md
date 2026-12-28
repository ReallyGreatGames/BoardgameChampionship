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

## Used by

- [`lib/components/statistics/QuestionStatistics.tsx`](../statistics/QuestionStatistics.md)
