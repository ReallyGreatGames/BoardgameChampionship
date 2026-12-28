import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { ID } from "@/lib/appwrite";
import { useTheme } from "@/lib/bootstrap/ThemeProvider";
import { ResultQuestionsModal } from "@/lib/components/admin/ResultQuestionsModal";
import { SettingsRow } from "@/lib/components/admin/SettingsRow";
import {
  ScheduleFormData,
  ScheduleItemModal,
} from "@/lib/components/schedule/ScheduleItemModal";
import { TimerSettingsModal } from "@/lib/components/schedule/TimerSettingsModal";
import { BackButton } from "@/lib/components/ui/BackButton";
import { Button } from "@/lib/components/ui/Button";
import { EmptyState } from "@/lib/components/ui/EmptyState";
import { useGameSetup } from "@/lib/hooks/useGameSetup";
import { useLotteryActions } from "@/lib/hooks/useLotteryActions";
import { localizeText } from "@/lib/i18n/content";
import type { Schedule } from "@/lib/models/schedule";
import { useScheduleStore } from "@/lib/stores/appwrite/schedule-store";
import { inset, space } from "@/lib/theme/spacing";
import { type } from "@/lib/theme/typography";
import { goTo } from "@/lib/utils/navigation";
import { gameSettingsHref, ScheduledGame } from "@/lib/utils/scheduled-games";
import { PLAYER_COLORS } from "@/lib/utils/timerColors";

type Props = {
  gameId: string;
  game: ScheduledGame | undefined;
  from?: string;
  onBack: () => void;
  onGameIdChange: (gameId: string) => void;
};

export function GameSettings({ gameId, game, from, onBack, onGameIdChange }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const { t, i18n } = useTranslation(["gameSettings"]);
  const updateSchedule = useScheduleStore((s) => s.update);
  const setup = useGameSetup(gameId);
  const photoActions = useLotteryActions();
  const [editingItem, setEditingItem] = useState<Schedule | undefined>(undefined);
  const [timerOpen, setTimerOpen] = useState(false);
  const [questionsOpen, setQuestionsOpen] = useState(false);

  const open = (path: string, params = "") => {
    const origin = gameSettingsHref(gameId, from);
    goTo(
      origin,
      `/(pages)/(user)/${path}?gameId=${encodeURIComponent(gameId)}${params}&from=${encodeURIComponent(origin)}`,
    );
  };

  const saveItem = async (data: ScheduleFormData) => {
    if (!editingItem || !(await updateSchedule({ ...editingItem, ...data }))) {
      throw new Error();
    }
    if (data.gameId !== gameId && game?.items.length === 1) {
      onGameIdChange(data.gameId ?? "");
    }
  };

  const attachCreatedGame = async (newId: string) => {
    await Promise.all(
      (game?.items ?? []).map((item) => updateSchedule({ ...item, gameId: newId })),
    );
    onGameIdChange(newId);
  };

  if (!game) {
    return (
      <View style={styles.content}>
        <BackButton onPress={onBack} />
        <EmptyState message={t("notFound")} />
      </View>
    );
  }

  const timerSummary = setup.game
    ? [
        t("timer.minutes", { minutes: Math.round(setup.game.durationMinutesTotal / 4) }),
        t("timer.colors", { count: setup.game.colors?.length || PLAYER_COLORS.length }),
      ].join(" · ")
    : t("timer.missing");

  return (
    <>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <BackButton onPress={onBack} />
        <Text style={styles.title}>{game.title}</Text>

        <View style={styles.section}>
          <Text style={styles.heading}>{t("general.heading")}</Text>
          {game.items.map((item) => (
            <SettingsRow
              key={item.$id}
              icon="calendar-outline"
              title={localizeText(item.title, i18n.language)}
              summary={t("general.summary", { minutes: item.durationPlanned })}
              onPress={() => setEditingItem({ ...item })}
            />
          ))}
          <SettingsRow
            icon="timer-outline"
            title={t("timer.title")}
            summary={timerSummary}
            onPress={() => setTimerOpen(true)}
          />
          <SettingsRow
            icon="list-outline"
            title={t("rules.title")}
            summary={t("ruleCount", { count: setup.ruleCount })}
            onPress={() => open("rules")}
          />
          <SettingsRow
            icon="stats-chart-outline"
            title={t("questions.title")}
            summary={
              setup.game
                ? t("questionCount", { count: setup.questions.length })
                : t("questions.needsTimer")
            }
            disabled={!setup.game}
            onPress={() => setQuestionsOpen(true)}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.heading}>{t("drawings.heading")}</Text>
          {setup.optionsLotteries.map((lottery) => (
            <SettingsRow
              key={lottery.$id}
              icon="gift-outline"
              title={localizeText(lottery.name, i18n.language)}
              summary={
                lottery.results.length > 0 ? t("drawings.pulled") : t("drawings.notPulled")
              }
              onPress={() =>
                open("lottery-options-edit", `&instanceId=${encodeURIComponent(lottery.$id)}`)
              }
            />
          ))}
          {setup.photoCount > 0 && (
            <SettingsRow
              icon="images-outline"
              title={t("drawings.photos")}
              summary={t("drawings.photoCount", { count: setup.photoCount })}
              onPress={() => open("lottery")}
            />
          )}
          {setup.photoCount + setup.optionsLotteries.length === 0 && (
            <Text style={styles.hint}>{t("drawings.empty")}</Text>
          )}
          <View style={styles.actions}>
            <Button
              label={t("drawings.addOptions")}
              icon="add"
              variant="secondary"
              onPress={() => open("lottery-options-edit", `&draft=${ID.unique()}`)}
            />
            {Platform.OS !== "web" && (
              <Button
                label={t("drawings.takePhoto")}
                icon="camera-outline"
                variant="secondary"
                disabled={photoActions.uploading}
                onPress={() => photoActions.takePhoto(gameId)}
              />
            )}
            <Button
              label={t("drawings.addPhoto")}
              icon="images-outline"
              variant="secondary"
              loading={photoActions.uploading}
              onPress={() => photoActions.pickFromLibrary(gameId)}
            />
          </View>
        </View>
      </ScrollView>

      <ScheduleItemModal
        visible={editingItem !== undefined}
        item={editingItem}
        nextSortIndex={0}
        onClose={() => setEditingItem(undefined)}
        onSave={saveItem}
      />
      <TimerSettingsModal
        visible={timerOpen}
        gameId={gameId}
        onClose={() => setTimerOpen(false)}
        onCreated={attachCreatedGame}
      />
      {questionsOpen && (
        <ResultQuestionsModal
          gameId={gameId}
          gameName={game.title}
          questions={setup.questions}
          onClose={() => setQuestionsOpen(false)}
        />
      )}
    </>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    content: { gap: inset.group, paddingBottom: inset.screenBottom },
    title: { ...type.h1, color: colors.text },
    section: { gap: inset.tight },
    heading: {
      fontSize: 13,
      fontWeight: "600",
      textTransform: "uppercase",
      letterSpacing: 0.5,
      color: colors.accent,
    },
    hint: { ...type.bodySmall, color: colors.textSecondary },
    actions: { flexDirection: "row", flexWrap: "wrap", gap: space[2] },
  });
}
