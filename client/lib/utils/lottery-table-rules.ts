import type {
  LotteryOption,
  LotteryTableRule,
  LotteryTableRuleKind,
  OptionsLottery,
} from "@/lib/models/options-lottery";

const KINDS: LotteryTableRuleKind[] = ["exclude", "fixed", "weights"];

export type TableRuleError =
  | "rule-no-tables"
  | "rule-duplicate-table"
  | "rule-invalid-fixed"
  | "rule-invalid-weight"
  | "rule-insufficient-weights";

export function isValidManualResult(
  options: LotteryOption[],
  pullsPerTable: number,
  optionIds: string[],
): boolean {
  return (
    optionIds.length === pullsPerTable &&
    optionIds.every((id) => {
      const option = options.find((candidate) => candidate.id === id);
      const count = optionIds.filter((other) => other === id).length;
      return option !== undefined && count <= option.maxPerTable;
    })
  );
}

export function parseTableRules(raw: string | null | undefined): LotteryTableRule[] {
  if (!raw) {
    return [];
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) {
    return [];
  }
  return parsed
    .filter((rule) => typeof rule?.id === "string" && KINDS.includes(rule.kind))
    .map((rule) => ({
      id: rule.id,
      kind: rule.kind,
      tables: Array.isArray(rule.tables) ? rule.tables : [],
      optionIds: Array.isArray(rule.optionIds) ? rule.optionIds : [],
      weights: rule.weights ?? {},
    }));
}

export function weightedOptionsForRule(
  options: LotteryOption[],
  rule: LotteryTableRule,
): LotteryOption[] {
  return options
    .map((option) => ({ ...option, weight: rule.weights[option.id] ?? option.weight }))
    .filter((option) => option.weight > 0);
}

export function validateTableRules(
  rules: LotteryTableRule[],
  options: LotteryOption[],
  pullsPerTable: number,
): TableRuleError | null {
  const seen = new Set<number>();
  for (const rule of rules) {
    if (rule.tables.length === 0) {
      return "rule-no-tables";
    }
    for (const table of rule.tables) {
      if (seen.has(table)) {
        return "rule-duplicate-table";
      }
      seen.add(table);
    }
    if (rule.kind === "fixed" && !isValidManualResult(options, pullsPerTable, rule.optionIds)) {
      return "rule-invalid-fixed";
    }
    if (rule.kind === "weights") {
      if (Object.values(rule.weights).some((weight) => !Number.isInteger(weight) || weight < 0)) {
        return "rule-invalid-weight";
      }
      const capacity = weightedOptionsForRule(options, rule).reduce(
        (sum, option) => sum + option.maxPerTable,
        0,
      );
      if (capacity < pullsPerTable) {
        return "rule-insufficient-weights";
      }
    }
  }
  return null;
}

export function removeOptionFromRules(
  rules: LotteryTableRule[],
  optionId: string,
): LotteryTableRule[] {
  return rules.map((rule) => ({
    ...rule,
    optionIds: rule.optionIds.filter((id) => id !== optionId),
    weights: Object.fromEntries(
      Object.entries(rule.weights).filter(([id]) => id !== optionId),
    ),
  }));
}

export function isTableExcluded(instance: OptionsLottery, table: number): boolean {
  return instance.tableRules.some(
    (rule) => rule.kind === "exclude" && rule.tables.includes(table),
  );
}

export function hasSameResultEverywhere(
  instance: OptionsLottery,
  tableNumbers: number[],
): boolean {
  const [first] = instance.results;
  if (!first) {
    return false;
  }
  const key = first.optionIds.join();
  const drawnTables = new Set(instance.results.map((result) => result.table));
  return (
    instance.results.every((result) => result.optionIds.join() === key) &&
    tableNumbers.every((table) => drawnTables.has(table))
  );
}
