import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, Text, View } from "react-native";
import { useTheme } from "@/lib/bootstrap/ThemeProvider";
import { localizeText } from "@/lib/i18n/content";
import type { Schedule } from "@/lib/models/schedule";
import { type } from "@/lib/theme/typography";

type Props = {
  label: string;
  item: Schedule;
};

export function ScheduleNote({ label, item }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const { t, i18n } = useTranslation(["home"]);

  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.title}>
        {localizeText(item.title, i18n.language)}
        <Text style={styles.label}> · {t("duration", { minutes: item.durationPlanned })}</Text>
      </Text>
    </View>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    label: { ...type.bodySmall, color: colors.textSecondary },
    title: { ...type.h2, color: colors.text },
  });
}
