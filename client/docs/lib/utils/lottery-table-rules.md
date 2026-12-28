# `lib/utils/lottery-table-rules.ts`

[← lib/utils](README.md)

## Purpose

Reading, checking and applying the table rules of an options lottery, without
Appwrite or React.

## Exports

| Export | Signature | Purpose |
|---|---|---|
| `parseTableRules(raw)` | `(string \| null \| undefined) => LotteryTableRule[]` | Parses `tableRulesJson`; `[]` when it is missing or malformed, entries of unknown kind are skipped |
| `validateTableRules(rules, options, pullsPerTable)` | `(LotteryTableRule[], LotteryOption[], number) => TableRuleError \| null` | The first problem that makes the rules undrawable, or `null` |
| `isValidManualResult(options, pullsPerTable, optionIds)` | `(LotteryOption[], number, string[]) => boolean` | Whether a hand-picked result has the right size, known options, and respects `maxPerTable`. Weights don't matter |
| `weightedOptionsForRule(options, rule)` | `(LotteryOption[], LotteryTableRule) => LotteryOption[]` | The options with the rule's weights, without those weighted 0. An option the rule doesn't mention keeps its normal weight |
| `removeOptionFromRules(rules, optionId)` | `(LotteryTableRule[], string) => LotteryTableRule[]` | Drops a deleted option from fixed results and weights |
| `isTableExcluded(instance, table)` | `(OptionsLottery, number) => boolean` | Whether the table has an "exclude" rule |
| `hasSameResultEverywhere(instance, tableNumbers)` | `(OptionsLottery, number[]) => boolean` | Whether all given tables have a result and all results are equal |

`TableRuleError` is also an i18n key under `lotteryOptions.errors`:

| Code | Triggered when |
|---|---|
| `rule-no-tables` | A rule has no table |
| `rule-duplicate-table` | A table is in two rules |
| `rule-invalid-fixed` | A fixed result fails `isValidManualResult` |
| `rule-invalid-weight` | A weight isn't a whole number of 0 or more |
| `rule-insufficient-weights` | The options weighted above 0 can't fill a table |

Covered by `npm run test:lottery-table-rules`.

## Used by

- [`TableRulesEditor.tsx`](../components/lottery/TableRulesEditor.md), [`DrawTab.tsx`](../components/lottery/DrawTab.md)
- [`lib/utils/lottery-draw.ts`](lottery-draw.md), [`options-lottery.ts`](options-lottery.md)
- [`lib/hooks/useOptionsLotteryActions.ts`](../hooks/useOptionsLotteryActions.md)
- [`lottery-options-edit.tsx`](../../app/(pages)/(user)/lottery-options-edit.md), [`lottery-results.tsx`](../../app/(pages)/(user)/lottery-results.md), [`lottery.tsx`](../../app/(pages)/(user)/lottery.md)
