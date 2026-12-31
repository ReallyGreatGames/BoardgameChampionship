import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useTheme } from "@/lib/bootstrap/ThemeProvider";
import { inset } from "@/lib/theme/spacing";
import { type } from "@/lib/theme/typography";
import { ui } from "@/lib/theme/ui";

type Props = {
  tables: number[];
  selected: number[];
  disabled?: number[];
  onToggle: (table: number) => void;
};

export function TablePicker({ tables, selected, disabled = [], onToggle }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const { t } = useTranslation(["lotteryOptions"]);

  return (
    <View style={styles.row}>
      {tables.map((table) => {
        const isSelected = selected.includes(table);
        const isDisabled = disabled.includes(table);
        return (
          <Pressable
            key={table}
            accessibilityRole="button"
            aria-pressed={isSelected}
            disabled={isDisabled}
            style={[
              styles.table,
              isSelected && styles.tableSelected,
              isDisabled && styles.tableDisabled,
            ]}
            onPress={() => onToggle(table)}
          >
            <Text style={[styles.text, isSelected && styles.textSelected]}>
              {t("manualTable", { table })}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    row: { flexDirection: "row", flexWrap: "wrap", gap: inset.tight },
    table: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: ui.buttonRadius,
      paddingHorizontal: 12,
      paddingVertical: 8,
    },
    tableSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
    tableDisabled: { opacity: ui.disabledOpacity },
    text: { ...type.button, color: colors.primary },
    textSelected: { color: colors.onAccent },
  });
}
