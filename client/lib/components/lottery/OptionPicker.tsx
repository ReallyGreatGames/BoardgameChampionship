import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useTheme } from "@/lib/bootstrap/ThemeProvider";
import { localizeOptionText } from "@/lib/i18n/content";
import type { LotteryOption } from "@/lib/models/options-lottery";
import { inset } from "@/lib/theme/spacing";
import { type } from "@/lib/theme/typography";
import { ui } from "@/lib/theme/ui";

type Props = {
  options: LotteryOption[];
  total: number;
  value: string[];
  onChange: (optionIds: string[]) => void;
};

export function OptionPicker({ options, total, value, onChange }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const { t, i18n } = useTranslation(["lotteryOptions"]);

  function toggle(option: LotteryOption) {
    const count = value.filter((id) => id === option.id).length;
    if (count < option.maxPerTable && value.length < total) {
      onChange([...value, option.id]);
      return;
    }
    if (count > 0) {
      const index = value.lastIndexOf(option.id);
      onChange(value.filter((_, i) => i !== index));
    }
  }

  return (
    <View style={styles.list}>
      <Text style={styles.label}>
        {t("manualSelectionCount", { selected: value.length, total })}
      </Text>
      {options.map((option) => {
        const count = value.filter((id) => id === option.id).length;
        return (
          <Pressable
            key={option.id}
            accessibilityRole="button"
            aria-pressed={count > 0}
            style={[styles.option, count > 0 && styles.optionSelected]}
            onPress={() => toggle(option)}
          >
            <Text style={styles.optionText}>
              {localizeOptionText(option.title, option.titleTranslations, i18n.language)}
            </Text>
            {count > 0 && <Text style={styles.count}>×{count}</Text>}
          </Pressable>
        );
      })}
    </View>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    list: { gap: inset.tight },
    label: { ...type.bodySmall, color: colors.textMuted },
    option: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: ui.buttonRadius,
      paddingHorizontal: 12,
      paddingVertical: 10,
    },
    optionSelected: { borderColor: colors.primary, backgroundColor: colors.surfaceHigh },
    optionText: { ...type.button, color: colors.text, flex: 1 },
    count: { ...type.button, color: colors.primary },
  });
}
