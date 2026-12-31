import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, Text, View } from "react-native";
import { useTheme } from "@/lib/bootstrap/ThemeProvider";
import { OptionPicker } from "@/lib/components/lottery/OptionPicker";
import { TablePicker } from "@/lib/components/lottery/TablePicker";
import { Button } from "@/lib/components/ui/Button";
import { useOptionsLotteryActions } from "@/lib/hooks/useOptionsLotteryActions";
import type { OptionsLottery } from "@/lib/models/options-lottery";
import { inset } from "@/lib/theme/spacing";
import { type } from "@/lib/theme/typography";
import { isValidManualResult } from "@/lib/utils/lottery-table-rules";
import { getResultForTable } from "@/lib/utils/options-lottery";

type Props = {
  instance: OptionsLottery;
  tableNumbers: number[];
  isSaved: boolean;
  onShowResults: () => void;
};

export function DrawTab({ instance, tableNumbers, isSaved, onShowResults }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const { t } = useTranslation(["lotteryOptions"]);
  const actions = useOptionsLotteryActions();
  const [selectedTables, setSelectedTables] = useState<number[]>([]);
  const [optionIds, setOptionIds] = useState<string[]>([]);
  const hasResults = instance.results.length > 0;

  function toggleTable(table: number) {
    if (selectedTables.includes(table)) {
      setSelectedTables(selectedTables.filter((value) => value !== table));
      return;
    }
    if (selectedTables.length === 0) {
      setOptionIds(getResultForTable(instance, table)?.optionIds ?? []);
    }
    setSelectedTables([...selectedTables, table]);
  }

  const pull = () =>
    actions.pull(
      instance,
      tableNumbers,
      hasResults
        ? {
            title: t("rePullConfirm.title"),
            message: t("rePullConfirm.message"),
            confirmLabel: t("rePullConfirm.confirm"),
            cancelLabel: t("rePullConfirm.cancel"),
            destructive: true,
          }
        : undefined,
    );

  const clearResults = () =>
    actions.clearResults(instance, {
      title: t("clearResultsConfirm.title"),
      message: t("clearResultsConfirm.message"),
      confirmLabel: t("clearResultsConfirm.confirm"),
      cancelLabel: t("clearResultsConfirm.cancel"),
      destructive: true,
    });

  async function assign() {
    await actions.assignResults(instance, selectedTables, optionIds);
    setSelectedTables([]);
    setOptionIds([]);
  }

  return (
    <View style={styles.content}>
      <Text style={styles.status}>
        {hasResults
          ? t("resultsStatus", { drawn: instance.results.length, total: tableNumbers.length })
          : t("notPulledYet")}
      </Text>
      <Button
        label={t("pull")}
        icon="shuffle"
        onPress={pull}
        disabled={!isSaved || tableNumbers.length === 0}
        loading={actions.isPulling(instance.$id)}
      />
      {!isSaved && <Text style={styles.hint}>{t("saveBeforePull")}</Text>}
      {tableNumbers.length === 0 && <Text style={styles.hint}>{t("noTablesYet")}</Text>}
      {hasResults && (
        <>
          <Button
            label={t("viewResultsFullscreen")}
            icon="expand-outline"
            variant="secondary"
            onPress={onShowResults}
          />
          <Button
            label={t("clearResults")}
            icon="refresh-outline"
            variant="ghost"
            onPress={clearResults}
            loading={actions.isClearing(instance.$id)}
          />
        </>
      )}

      {tableNumbers.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>{t("manualAssignSectionTitle")}</Text>
          <Text style={styles.hint}>{t("manualAssignDescription")}</Text>
          <TablePicker tables={tableNumbers} selected={selectedTables} onToggle={toggleTable} />
        </>
      )}
      {selectedTables.length > 0 && (
        <>
          <OptionPicker
            options={instance.options}
            total={instance.pullsPerTable}
            value={optionIds}
            onChange={setOptionIds}
          />
          <Button
            label={t("manualAssign")}
            onPress={assign}
            disabled={!isValidManualResult(instance.options, instance.pullsPerTable, optionIds)}
            loading={actions.isAssigning(instance.$id)}
          />
        </>
      )}
    </View>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    content: { gap: inset.list },
    status: { ...type.h3, color: colors.text },
    hint: { ...type.bodySmall, color: colors.textSecondary },
    sectionTitle: { ...type.h3, color: colors.text, marginTop: inset.card },
  });
}
