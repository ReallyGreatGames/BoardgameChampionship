import { Ionicons } from "@expo/vector-icons";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, Text, View } from "react-native";
import { useTheme } from "@/lib/bootstrap/ThemeProvider";
import { useMessageOfTheDay } from "@/lib/hooks/useMessageOfTheDay";
import { localizeText } from "@/lib/i18n/content";
import { inset, space } from "@/lib/theme/spacing";
import { type } from "@/lib/theme/typography";

export function MessageBanner() {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const { t, i18n } = useTranslation(["messageOfTheDay"]);
  const message = useMessageOfTheDay();

  if (!message) {
    return null;
  }

  const time = new Date(message.publishedAt).toLocaleTimeString(i18n.language, {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <View style={styles.banner} accessibilityRole="alert">
      <Ionicons name="megaphone-outline" size={22} color={colors.accent} />
      <View style={styles.body}>
        <View style={styles.headingRow}>
          <Text style={styles.heading}>{t("heading")}</Text>
          <Text style={styles.time}>{time}</Text>
        </View>
        <Text style={styles.text}>{localizeText(message.text, i18n.language)}</Text>
      </View>
    </View>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    banner: {
      flexDirection: "row",
      gap: space[3],
      padding: inset.card,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.accent,
      backgroundColor: colors.accent + "14",
    },
    body: {
      flex: 1,
      gap: space[1],
    },
    headingRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      gap: space[2],
    },
    heading: {
      ...type.eyebrow,
      color: colors.accent,
      flexShrink: 1,
    },
    time: {
      ...type.caption,
      color: colors.textSecondary,
    },
    text: {
      ...type.body,
      color: colors.text,
    },
  });
}
