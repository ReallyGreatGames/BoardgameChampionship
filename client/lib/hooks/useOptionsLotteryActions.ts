import { useAuth } from "@/lib/auth";
import { DialogOptions, useDialog } from "@/lib/components/ui/Dialog";
import { LotteryOption, LotteryTableRule, OptionsLottery } from "@/lib/models/options-lottery";
import { useOptionsLotteryStore } from "@/lib/stores/appwrite/options-lottery-store";
import {
  computeDraw,
  validateLotteryConfig,
} from "@/lib/utils/lottery-draw";
import { isValidManualResult, validateTableRules } from "@/lib/utils/lottery-table-rules";
import {
  parseOptionsLottery,
  serializeOptions,
  serializeResults,
} from "@/lib/utils/options-lottery";
import { useState } from "react";

export type LotteryConfigInput = {
  name: string;
  pullsPerTable: number;
  sameForAllTables: boolean;
  options: LotteryOption[];
  tableRules: LotteryTableRule[];
};

function isValidConfig(config: LotteryConfigInput): boolean {
  return (
    !validateLotteryConfig(config.options, config.pullsPerTable) &&
    !validateTableRules(config.tableRules, config.options, config.pullsPerTable)
  );
}

export function useOptionsLotteryActions() {
  const { isAdmin } = useAuth();
  const store = useOptionsLotteryStore();
  const { confirm } = useDialog();
  const [saving, setSaving] = useState(false);
  const [pullingId, setPullingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [clearingId, setClearingId] = useState<string | null>(null);
  const [assigningId, setAssigningId] = useState<string | null>(null);

  function canRemoveOption(instance: OptionsLottery, optionId: string): boolean {
    return !instance.results.some((r) => r.optionIds.includes(optionId));
  }

  async function create(
    gameId: string,
    config: LotteryConfigInput,
  ): Promise<OptionsLottery | null> {
    if (!isAdmin || !isValidConfig(config)) {
      return null;
    }
    setSaving(true);
    try {
      const row = await store.add({
        gameId,
        name: config.name,
        pullsPerTable: config.pullsPerTable,
        sameForAllTables: config.sameForAllTables,
        optionsJson: serializeOptions(config.options),
        resultsJson: "[]",
        ...(config.tableRules.length > 0 && {
          tableRulesJson: JSON.stringify(config.tableRules),
        }),
      });
      return row ? parseOptionsLottery(row) : null;
    } finally {
      setSaving(false);
    }
  }

  async function update(instance: OptionsLottery, config: LotteryConfigInput): Promise<boolean> {
    if (!isAdmin || !isValidConfig(config)) {
      return false;
    }
    const stillReferenced = instance.results
      .flatMap((r) => r.optionIds)
      .some((id) => !config.options.some((o) => o.id === id));
    if (stillReferenced) {
      return false;
    }
    setSaving(true);
    try {
      return await store.update({
        $id: instance.$id,
        name: config.name,
        pullsPerTable: config.pullsPerTable,
        sameForAllTables: config.sameForAllTables,
        optionsJson: serializeOptions(config.options),
        ...((config.tableRules.length > 0 || instance.tableRules.length > 0) && {
          tableRulesJson: JSON.stringify(config.tableRules),
        }),
      });
    } finally {
      setSaving(false);
    }
  }

  async function pull(
    instance: OptionsLottery,
    tableNumbers: number[],
    confirmOpts?: DialogOptions,
  ): Promise<boolean> {
    if (!isAdmin) {
      return false;
    }
    if (instance.results.length > 0 && confirmOpts) {
      const ok = await confirm(confirmOpts);
      if (!ok) {
        return false;
      }
    }
    setPullingId(instance.$id);
    try {
      const results = computeDraw(
        instance.options,
        instance.pullsPerTable,
        tableNumbers,
        instance.sameForAllTables,
        instance.tableRules,
      );
      return await store.update({ $id: instance.$id, resultsJson: serializeResults(results) });
    } catch (e: any) {
      await confirm({
        title: "Pull failed",
        message: e?.message ?? "Unknown error",
        cancelLabel: null,
      });
      return false;
    } finally {
      setPullingId(null);
    }
  }

  async function clearResults(
    instance: OptionsLottery,
    confirmOpts?: DialogOptions,
  ): Promise<boolean> {
    if (!isAdmin || instance.results.length === 0) {
      return false;
    }
    if (confirmOpts) {
      const ok = await confirm(confirmOpts);
      if (!ok) {
        return false;
      }
    }
    setClearingId(instance.$id);
    try {
      return await store.update({ $id: instance.$id, resultsJson: "[]" });
    } finally {
      setClearingId(null);
    }
  }

  async function assignResults(
    instance: OptionsLottery,
    tableNumbers: number[],
    optionIds: string[],
  ): Promise<boolean> {
    if (
      !isAdmin ||
      tableNumbers.length === 0 ||
      !isValidManualResult(instance.options, instance.pullsPerTable, optionIds)
    ) {
      return false;
    }

    setAssigningId(instance.$id);
    try {
      const selectedTables = new Set(tableNumbers);
      const untouchedResults = instance.results.filter((result) => !selectedTables.has(result.table));
      const assignedResults = tableNumbers.map((table) => ({
        table,
        optionIds: [...optionIds],
      }));
      return await store.update({
        $id: instance.$id,
        resultsJson: serializeResults([...untouchedResults, ...assignedResults]),
      });
    } finally {
      setAssigningId(null);
    }
  }

  async function remove(instance: OptionsLottery, confirmOpts?: DialogOptions): Promise<boolean> {
    if (!isAdmin) {
      return false;
    }
    if (confirmOpts) {
      const ok = await confirm(confirmOpts);
      if (!ok) {
        return false;
      }
    }
    setDeletingId(instance.$id);
    try {
      return await store.delete(instance);
    } finally {
      setDeletingId(null);
    }
  }

  return {
    isAdmin,
    saving,
    canRemoveOption,
    create,
    update,
    pull,
    assignResults,
    clearResults,
    remove,
    isPulling: (id: string) => pullingId === id,
    isDeleting: (id: string) => deletingId === id,
    isClearing: (id: string) => clearingId === id,
    isAssigning: (id: string) => assigningId === id,
  };
}
