# `lib/components/results/ResultQuestionFields.tsx`

[← lib/components/results](README.md)

## Purpose

Input card for a game's additional statistics questions, shared by the
players' result entry and the admin's input mode.

## Exports

### `ResultQuestionFields(props: Props): JSX.Element | null`

| Prop | Type | Meaning |
|---|---|---|
| `questions` | `ResultQuestion[]` | Questions to show, in order; renders `null` when empty |
| `answers` | `AnswerDrafts` | Current inputs, see [`result-questions.ts`](../../utils/result-questions.md) |
| `playerNames` | `string[]` | Seat labels for per-player questions |
| `disabled` | `boolean` (default `false`) | Shows the answers read-only |
| `onChange` | `(questionId: string, index: number, value: string) => void` | Called with the new input; `index` is the seat, or `0` for per-table questions |

## How it works

Yes/no questions and predefined values render as chips, everything else as a
text field with an error line when the input doesn't fit the type. Tapping
the selected chip again clears it, which is the only way to take back an
optional answer.

## Used by

- [`app/(pages)/(user)/results.tsx`](../../../app/(pages)/(user)/results.md)
- [`lib/components/results/ResultsAdminTab.tsx`](ResultsAdminTab.md)
