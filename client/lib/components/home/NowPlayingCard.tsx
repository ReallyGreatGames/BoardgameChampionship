import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, Text, View } from "react-native";
import { useTheme } from "@/lib/bootstrap/ThemeProvider";
import { DrawingResults } from "@/lib/components/game/DrawingResults";
import { Table } from "@/lib/components/game/Table";
import { MatchFacts } from "@/lib/components/home/MatchFacts";
import { useOpenGame } from "@/lib/components/schedule/useOpenGame";
import { Badge } from "@/lib/components/ui/Badge";
import { Button } from "@/lib/components/ui/Button";
import { ParticipantMatch } from "@/lib/hooks/useParticipantOverview";
import { useRoundCountdown } from "@/lib/hooks/useRoundCountdown";
import { localizeText } from "@/lib/i18n/content";
import { inset, space } from "@/lib/theme/spacing";
import { type } from "@/lib/theme/typography";
import { ui } from "@/lib/theme/ui";

interface Props {
  match: ParticipantMatch;
}

export function NowPlayingCard({ match }: Props) {
  const { colors } = useTheme();
  const { t, i18n } = useTranslation(["home"]);
  const countdown = useRoundCountdown(match.item);
  const openGame = useOpenGame("/");
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const lateStyle = countdown.isOvertime && { color: colors.error };

  return (
    <View style={styles.card}>
      <View style={styles.titleRow}>
        <Text style={styles.title}>{localizeText(match.item.title, i18n.language)}</Text>
        <Badge
          label={
            countdown.isPaused
              ? t("paused")
              : countdown.isOvertime
                ? t("overtime")
                : t("live")
          }
          tone={countdown.isPaused ? "warning" : countdown.isOvertime ? "danger" : "info"}
        />
      </View>

      <MatchFacts tableNumber={match.tableNumber} round={match.round} />

      <View style={styles.countdownRow}>
        <Text style={[styles.countdown, lateStyle]}>
          {countdown.isOvertime ? `+${countdown.label}` : countdown.label}
        </Text>
        <Text style={[styles.countdownCaption, lateStyle]}>
          {countdown.isOvertime ? t("overRoundTime") : t("leftInRound")}
        </Text>
      </View>

      <DrawingResults gameId={match.gameId} />

      <Table gameId={match.gameId} showTableNumber={false} />

      <Button
        label={t("openMatch")}
        icon="arrow-forward"
        onPress={() => openGame(match.gameId)}
      />
    </View>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    card: {
      backgroundColor: colors.surface,
      borderWidth: 2,
      borderColor: colors.primary,
      borderRadius: ui.cardRadius,
      padding: inset.card,
      gap: space[3],
    },
    titleRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      justifyContent: "space-between",
      gap: inset.list,
    },
    title: {
      ...type.h2,
      color: colors.text,
      flex: 1,
      minWidth: 0,
    },
    countdownRow: {
      flexDirection: "row",
      alignItems: "baseline",
      gap: space[2],
    },
    countdown: {
      ...type.h2,
      color: colors.text,
      fontVariant: ["tabular-nums"],
    },
    countdownCaption: {
      ...type.bodySmall,
      color: colors.textSecondary,
      flex: 1,
      minWidth: 0,
    },
  });
}
