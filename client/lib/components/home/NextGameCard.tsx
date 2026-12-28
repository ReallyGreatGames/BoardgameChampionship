import { Ionicons } from "@expo/vector-icons";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useTheme } from "@/lib/bootstrap/ThemeProvider";
import { DrawingResults } from "@/lib/components/game/DrawingResults";
import { Table } from "@/lib/components/game/Table";
import { MatchFacts } from "@/lib/components/home/MatchFacts";
import { useOpenGame } from "@/lib/components/schedule/useOpenGame";
import { Button } from "@/lib/components/ui/Button";
import type { ParticipantGameEntry } from "@/lib/hooks/useParticipantOverview";
import { inset, space } from "@/lib/theme/spacing";
import { type } from "@/lib/theme/typography";
import { ui } from "@/lib/theme/ui";

type Props = {
  entry: ParticipantGameEntry;
  isMain: boolean;
};

export function NextGameCard({ entry, isMain }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const { t } = useTranslation(["home"]);
  const openGame = useOpenGame("/");
  const open = () => openGame(entry.gameId);

  if (isMain) {
    return (
      <View style={[styles.card, styles.cardMain]}>
        <View>
          <Text style={styles.label}>{t("nextGame")}</Text>
          <Text style={styles.titleMain}>{entry.title}</Text>
        </View>
        <MatchFacts tableNumber={entry.tableNumber} round={entry.round} />
        <DrawingResults gameId={entry.gameId} />
        <Table gameId={entry.gameId} showTableNumber={false} />
        <Button label={t("openMatch")} icon="arrow-forward" onPress={open} />
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        onPress={open}
        style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      >
        <View style={styles.text}>
          <Text style={styles.label}>{t("nextGame")}</Text>
          <Text style={styles.title}>
            {entry.title} ·{" "}
            {entry.tableNumber !== null
              ? t("tableTitle", { table: entry.tableNumber })
              : t("tableToBeAnnounced")}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
      </Pressable>
      <DrawingResults gameId={entry.gameId} />
    </View>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    card: {
      gap: space[3],
      padding: inset.card,
      borderRadius: ui.cardRadius,
      borderWidth: 1,
      borderColor: colors.border,
    },
    cardMain: {
      borderWidth: 2,
      borderColor: colors.primary,
      backgroundColor: colors.surface,
    },
    row: { flexDirection: "row", alignItems: "center", gap: space[3] },
    pressed: { opacity: 0.7 },
    text: { flex: 1, minWidth: 0 },
    label: { ...type.bodySmall, color: colors.textSecondary },
    title: { ...type.h3, color: colors.text },
    titleMain: { ...type.h2, color: colors.text },
  });
}
