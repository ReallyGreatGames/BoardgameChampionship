import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { ID } from "@/lib/appwrite";
import { useTheme } from "@/lib/bootstrap/ThemeProvider";
import { OptionPicker } from "@/lib/components/lottery/OptionPicker";
import { TablePicker } from "@/lib/components/lottery/TablePicker";
import { ChipGroup } from "@/lib/components/ui/ChipGroup";
import { localizeOptionText } from "@/lib/i18n/content";
import type {
  LotteryOption,
  LotteryTableRule,
  LotteryTableRuleKind,
} from "@/lib/models/options-lottery";
import { inset } from "@/lib/theme/spacing";
import { fonts, type } from "@/lib/theme/typography";
import { ui } from "@/lib/theme/ui";
import { validateTableRules } from "@/lib/utils/lottery-table-rules";

type Props = {
  rules: LotteryTableRule[];
  options: LotteryOption[];
  pullsPerTable: number;
  tableNumbers: number[];
  onChange: (rules: LotteryTableRule[]) => void;
};

export function TableRulesEditor({
  rules,
  options,
  pullsPerTable,
  tableNumbers,
  onChange,
}: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const { t, i18n } = useTranslation(["lotteryOptions"]);

  const [openId, setOpenId] = useState<string | null>(
    () =>
      rules.find((rule) => validateTableRules([rule], options, pullsPerTable) !== null)?.id ?? null,
  );

  const kinds: { value: LotteryTableRuleKind; label: string }[] = [
    { value: "exclude", label: t("tableRules.exclude") },
    { value: "fixed", label: t("tableRules.fixed") },
    { value: "weights", label: t("tableRules.weights") },
  ];

  const patch = (id: string, changes: Partial<LotteryTableRule>) =>
    onChange(rules.map((rule) => (rule.id === id ? { ...rule, ...changes } : rule)));

  const toggleTable = (rule: LotteryTableRule, table: number) =>
    patch(rule.id, {
      tables: rule.tables.includes(table)
        ? rule.tables.filter((value) => value !== table)
        : [...rule.tables, table].sort((a, b) => a - b),
    });

  const addRule = () => {
    const id = ID.unique();
    onChange([...rules, { id, kind: "fixed", tables: [], optionIds: [], weights: {} }]);
    setOpenId(id);
  };

  const optionTitle = (option: LotteryOption) =>
    localizeOptionText(option.title, option.titleTranslations, i18n.language);

  const summaryOf = (rule: LotteryTableRule) => {
    const kind = t(`tableRules.${rule.kind}`);
    if (rule.kind !== "fixed" || rule.optionIds.length === 0) {
      return kind;
    }
    const titles = options
      .flatMap((option) =>
        rule.optionIds.filter((id) => id === option.id).map(() => optionTitle(option)),
      )
      .join(", ");
    return `${kind}: ${titles}`;
  };

  return (
    <View style={styles.section}>
      <Text style={styles.hint}>{t("tableRules.description")}</Text>

      {rules.map((rule) => {
        const usedElsewhere = rules
          .filter((other) => other.id !== rule.id)
          .flatMap((other) => other.tables)
          .filter((table) => !rule.tables.includes(table));
        const tables = [...new Set([...tableNumbers, ...rule.tables])].sort((a, b) => a - b);
        const isOpen = rule.id === openId;
        const isInvalid = validateTableRules([rule], options, pullsPerTable) !== null;
        const header = (
          <Pressable
            accessibilityRole="button"
            aria-expanded={isOpen}
            onPress={() => setOpenId(isOpen ? null : rule.id)}
            style={({ pressed }) => [styles.cardHeader, pressed && styles.pressed]}
          >
            <View style={styles.headerText}>
              <Text style={styles.title}>
                {rule.tables.length > 0
                  ? t("tableRules.tables", {
                      count: rule.tables.length,
                      tables: rule.tables.join(", "),
                    })
                  : t("tableRules.noTableSelected")}
              </Text>
              <Text style={styles.hint}>{summaryOf(rule)}</Text>
            </View>
            <Ionicons
              name={isOpen ? "chevron-up" : "chevron-down"}
              size={18}
              color={colors.textSecondary}
            />
          </Pressable>
        );
        if (!isOpen) {
          return (
            <View key={rule.id} style={[styles.card, isInvalid && styles.cardInvalid]}>
              {header}
            </View>
          );
        }
        return (
          <View key={rule.id} style={[styles.card, isInvalid && styles.cardInvalid]}>
            {header}
            <ChipGroup
              mode="select"
              options={kinds}
              value={rule.kind}
              onChange={(kind) => patch(rule.id, { kind })}
            />

            <Text style={styles.hint}>{t(`tableRules.${rule.kind}Hint`)}</Text>

            <TablePicker
              tables={tables}
              selected={rule.tables}
              disabled={usedElsewhere}
              onToggle={(table) => toggleTable(rule, table)}
            />

            {rule.kind === "fixed" && (
              <OptionPicker
                options={options}
                total={pullsPerTable}
                value={rule.optionIds}
                onChange={(optionIds) => patch(rule.id, { optionIds })}
              />
            )}

            {rule.kind === "weights" &&
              options.map((option) => {
                const title = optionTitle(option);
                return (
                  <View key={option.id} style={styles.weightRow}>
                    <Text style={styles.weightLabel}>{title}</Text>
                    <TextInput
                      accessibilityLabel={t("tableRules.weightFor", { title })}
                      style={styles.weightInput}
                      value={String(rule.weights[option.id] ?? option.weight)}
                      onChangeText={(text) =>
                        patch(rule.id, {
                          weights: { ...rule.weights, [option.id]: parseInt(text, 10) || 0 },
                        })
                      }
                      keyboardType="number-pad"
                      selectTextOnFocus
                    />
                  </View>
                );
              })}

            <Pressable
              accessibilityRole="button"
              onPress={() => onChange(rules.filter((other) => other.id !== rule.id))}
              style={styles.remove}
            >
              <Ionicons name="trash-outline" size={18} color={colors.error} />
              <Text style={styles.removeText}>{t("tableRules.remove")}</Text>
            </Pressable>
          </View>
        );
      })}

      {tableNumbers.length === 0 ? (
        <Text style={styles.hint}>{t("noTablesYet")}</Text>
      ) : (
        <Pressable accessibilityRole="button" style={styles.add} onPress={addRule}>
          <Ionicons name="add" size={18} color={colors.primary} />
          <Text style={styles.addText}>{t("tableRules.add")}</Text>
        </Pressable>
      )}
    </View>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    section: { gap: inset.list },
    hint: { ...type.bodySmall, color: colors.textSecondary },
    card: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: ui.cardRadius,
      padding: inset.card,
      gap: inset.list,
    },
    cardInvalid: { borderColor: colors.error },
    cardHeader: { flexDirection: "row", alignItems: "center", gap: inset.tight },
    pressed: { opacity: 0.7 },
    headerText: { flex: 1, minWidth: 0 },
    title: { ...type.body, fontFamily: fonts.bodyBold, color: colors.text },
    remove: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      minHeight: 44,
    },
    removeText: { ...type.button, color: colors.error },
    weightRow: { flexDirection: "row", alignItems: "center", gap: inset.tight },
    weightLabel: { ...type.body, color: colors.text, flex: 1 },
    weightInput: {
      ...type.body,
      color: colors.text,
      width: 80,
      backgroundColor: colors.surfaceHigh,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: ui.inputRadius,
      paddingVertical: 8,
      paddingHorizontal: 10,
    },
    add: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: ui.buttonRadius,
      paddingVertical: 10,
    },
    addText: { ...type.button, color: colors.primary },
  });
}
