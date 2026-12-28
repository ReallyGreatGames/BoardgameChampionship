# `lib/models/result-question.ts`

[← lib/models](README.md)

## Purpose

Extra questions an admin can attach to a game, answered by each table when
it enters its result. Not Appwrite documents: both questions and answers are
JSON in a string column, see [`backend-schema.md`](../../backend-schema.md).

## Exports

| Type | Definition | Meaning |
|---|---|---|
| `ResultQuestionType` | `"boolean" \| "string" \| "integer" \| "decimal"` | Kind of answer |
| `ResultQuestionScope` | `"table" \| "player"` | One answer for the whole table, or one per seat |
| `AnswerValue` | `string \| number \| boolean` | One given answer |
| `ResultAnswers` | `Record<string, (AnswerValue \| null)[]>` | Answers by question id; `null` = unanswered |

### `ResultQuestion`

| Property | Type | Meaning |
|---|---|---|
| `id` | `string` | Stable id that ties answers to the question, also after it is renamed or moved |
| `label` | `LocalizedText` | The question in German and/or English |
| `type` | `ResultQuestionType` | Kind of answer |
| `scope` | `ResultQuestionScope` | Who answers |
| `required` | `boolean` | Whether it blocks signing and submitting until answered |
| `options` | `string[]` | Predefined values to choose from; empty for free input. Numbers are stored in the form `String(number)` produces. Always empty for `boolean`. |

## Used by

- [`lib/utils/result-questions.ts`](../utils/result-questions.md), [`result-question-stats.ts`](../utils/result-question-stats.md)
- [`lib/components/results/ResultQuestionFields.tsx`](../components/results/ResultQuestionFields.md)
- [`lib/components/admin/ResultQuestionsModal.tsx`](../components/admin/ResultQuestionsModal.md)
- [`lib/components/statistics/QuestionStatistics.tsx`](../components/statistics/QuestionStatistics.md)
