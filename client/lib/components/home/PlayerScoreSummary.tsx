import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useTheme } from "@/lib/bootstrap/ThemeProvider";
import { PlayerGameList } from "@/lib/components/home/PlayerGameList";
import { ParticipantGameEntry } from "@/lib/hooks/useParticipantOverview";
import { inset, space } from "@/lib/theme/spacing";
import { type } from "@/lib/theme/typography";
import { ui } from "@/lib/theme/ui";
import { formatPoints } from "@/lib/utils";

interface Props {
  entries: ParticipantGameEntry[];
  totalPoints: number;
  playedCount: number;
  totalCount: number;
  openByDefault: boolean;
}

export function PlayerScoreSummary({
  entries,
  totalPoints,
  playedCount,
  totalCount,
  openByDefault,
}: Props) {
  const { colors } = useTheme();
  const { t } = useTranslation(["home"]);
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const [toggled, setToggled] = useState<boolean | null>(null);
  const isOpen = toggled ?? openByDefault;

  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        aria-expanded={isOpen}
        onPress={() => setToggled(!isOpen)}
        style={({ pressed }) => [styles.headline, pressed && styles.pressed]}
      >
        <View style={styles.text}>
          <Text style={styles.label}>{t("myResults")}</Text>
          <Text style={styles.points}>
            {formatPoints(totalPoints)} {t("points")}
            <Text style={styles.label}>
              {" "}
              {t("afterGames", { played: playedCount, total: totalCount })}
            </Text>
          </Text>
        </View>
        <Ionicons
          name={isOpen ? "chevron-up" : "chevron-down"}
          size={18}
          color={colors.textSecondary}
        />
      </Pressable>
      {isOpen && <PlayerGameList entries={entries} />}
    </View>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    card: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: ui.cardRadius,
      padding: inset.card,
      gap: space[2],
    },
    pressed: { opacity: 0.7 },
    headline: { flexDirection: "row", alignItems: "center", gap: space[3] },
    text: { flex: 1, minWidth: 0 },
    label: { ...type.bodySmall, color: colors.textSecondary },
    points: { ...type.h3, color: colors.text },
  });
}
