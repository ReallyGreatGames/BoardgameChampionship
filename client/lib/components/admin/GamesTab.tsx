import { Ionicons } from "@expo/vector-icons";
import { ComponentProps, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, StyleSheet, Text } from "react-native";
import { useTheme } from "@/lib/bootstrap/ThemeProvider";
import { GameSettings } from "@/lib/components/admin/GameSettings";
import { SettingsRow } from "@/lib/components/admin/SettingsRow";
import { EmptyState } from "@/lib/components/ui/EmptyState";
import { useGameSetup } from "@/lib/hooks/useGameSetup";
import { useScheduleStore } from "@/lib/stores/appwrite/schedule-store";
import { inset } from "@/lib/theme/spacing";
import { type } from "@/lib/theme/typography";
import { listScheduledGames, ScheduledGame } from "@/lib/utils/scheduled-games";

type Props = {
  gameId?: string;
  from?: string;
  onSelect: (gameId: string) => void;
  onBack: () => void;
};

function GameRow({ game, onPress }: { game: ScheduledGame; onPress: () => void }) {
  const { t } = useTranslation(["gameSettings"]);
  const setup = useGameSetup(game.gameId);

  const summary = [
    setup.game ? t("list.timerSet") : t("list.timerMissing"),
    t("ruleCount", { count: setup.ruleCount }),
    t("drawingCount", { count: setup.photoCount + setup.optionsLotteries.length }),
    t("questionCount", { count: setup.questions.length }),
  ].join(" · ");

  return (
    <SettingsRow
      icon={(game.icon || "game-controller-outline") as ComponentProps<typeof Ionicons>["name"]}
      title={game.title}
      summary={summary}
      onPress={onPress}
    />
  );
}

export function GamesTab({ gameId, from, onSelect, onBack }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const { t, i18n } = useTranslation(["gameSettings"]);
  const schedules = useScheduleStore((s) => s.collection);
  const games = useMemo(
    () => listScheduledGames(schedules, i18n.language),
    [schedules, i18n.language],
  );

  if (gameId) {
    return (
      <GameSettings
        key={gameId}
        gameId={gameId}
        game={games.find((g) => g.gameId === gameId)}
        from={from}
        onBack={onBack}
        onGameIdChange={onSelect}
      />
    );
  }

  if (games.length === 0) {
    return <EmptyState message={t("list.empty")} />;
  }

  return (
    <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
      <Text style={styles.hint}>{t("list.hint")}</Text>
      {games.map((game) => (
        <GameRow key={game.gameId} game={game} onPress={() => onSelect(game.gameId)} />
      ))}
    </ScrollView>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    list: { gap: inset.tight, paddingBottom: inset.screenBottom },
    hint: { ...type.bodySmall, color: colors.textSecondary },
  });
}
