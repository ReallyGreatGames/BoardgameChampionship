# `lib/utils/result-questions.ts`

[← lib/utils](README.md)

## Purpose

Parsing, validation and serialization of a game's
[`ResultQuestion`](../models/result-question.md)s and their answers.

## Exports

| Export | Signature | Purpose |
|---|---|---|
| `AnswerDrafts` | `Record<string, string[]>` | Form state: question id → raw input per seat (or one entry per table); `""` = unanswered |
| `AnswerState` | `"empty" \| "invalid" \| "valid"` | State of one input |
| `parseQuestions(raw)` | `(string \| null \| undefined) => ResultQuestion[]` | Reads `Game.resultQuestions`; malformed JSON or entries are skipped |
| `answerCount(question)` | `(ResultQuestion) => number` | `4` for per-player questions, else `1` |
| `parseAnswerValue(type, draft)` | `(ResultQuestionType, string) => AnswerValue \| null` | Converts one input; `null` if empty or not of that type. Decimals accept `,` and `.` |
| `answerState(question, draft)` | `(ResultQuestion, string) => AnswerState` | Also checks membership in `options` |
| `areAnswersComplete(questions, drafts)` | `(ResultQuestion[], AnswerDrafts) => boolean` | Every required answer given and no answer invalid, optional ones included |
| `parseAnswers(raw)` | `(string \| null \| undefined) => AnswerDrafts` | Reads `Result.statistics` into form state; malformed JSON gives `{}` |
| `toAnswers(questions, drafts)` | `(ResultQuestion[], AnswerDrafts) => ResultAnswers` | Typed answers for exactly the given questions; invalid ones become `null` |
| `serializeAnswers(questions, drafts)` | `(ResultQuestion[], AnswerDrafts) => string` | `toAnswers` as the JSON stored in `Result.statistics` |
| `setAnswer(drafts, questionId, index, value)` | `=> AnswerDrafts` | Immutable update of one input |
| `normalizeOptions(type, text)` | `=> { options: string[]; invalid: string[] }` | Turns the editor's one-value-per-line text into options, and lists the lines that don't fit the type |

## How it works

`parseAnswers` doesn't need the questions, so a result can be loaded into the
form before the `games` collection has arrived. The type only matters when
validating and saving.

Option values are normalized (`1,5` → `1.5`), because a stored number comes
back as `String(1.5)` and has to match its option.

Covered by `npm run test:result-questions`.

## Used by

- [`app/(pages)/(user)/results.tsx`](../../app/(pages)/(user)/results.md)
- [`lib/components/results/ResultsAdminTab.tsx`](../components/results/ResultsAdminTab.md), [`ResultQuestionFields.tsx`](../components/results/ResultQuestionFields.md)
- [`lib/components/admin/ResultQuestionsModal.tsx`](../components/admin/ResultQuestionsModal.md)
- [`lib/components/statistics/QuestionStatistics.tsx`](../components/statistics/QuestionStatistics.md)
- [`lib/utils/result-question-stats.ts`](result-question-stats.md)
