import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { LOTTERY_BUCKET_ID, storage } from "@/lib/appwrite";
import { usePlayer } from "@/lib/bootstrap/PlayerProvider";
import { useTheme } from "@/lib/bootstrap/ThemeProvider";
import { FeatureFlagSlugs } from "@/lib/feature-flags/feature-flag-slugs";
import { useFeatureFlags } from "@/lib/feature-flags/useFeatureFlags";
import { localizeOptionText, localizeText } from "@/lib/i18n/content";
import { useLotteryStore } from "@/lib/stores/appwrite/lottery-store";
import { useOptionsLotteryStore } from "@/lib/stores/appwrite/options-lottery-store";
import { useScheduleStore } from "@/lib/stores/appwrite/schedule-store";
import { useTableStore } from "@/lib/stores/appwrite/table-store";
import { inset, space } from "@/lib/theme/spacing";
import { fonts, type } from "@/lib/theme/typography";
import { ui } from "@/lib/theme/ui";
import { goTo } from "@/lib/utils/navigation";
import { listPlayerDrawings } from "@/lib/utils/player-drawings";

export function DrawingResults() {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const { t, i18n } = useTranslation(["home"]);
  const { player } = usePlayer();
  const isFeatureEnabled = useFeatureFlags();
  const schedules = useScheduleStore((s) => s.collection);
  const tables = useTableStore((s) => s.collection);
  const optionsRows = useOptionsLotteryStore((s) => s.collection);
  const photos = useLotteryStore((s) => s.collection);

  const playerId = player?.$id;
  const games = useMemo(
    () =>
      playerId ? listPlayerDrawings({ schedules, tables, optionsRows, photos, playerId }) : [],
    [schedules, tables, optionsRows, photos, playerId],
  );

  if (games.length === 0 || !isFeatureEnabled(FeatureFlagSlugs.LOTTERY)) {
    return null;
  }

  const language = i18n.language;

  return (
    <View style={styles.section}>
      <Text style={styles.sectionLabel}>{t("drawings.heading")}</Text>
      {games.map((game) => (
        <Pressable
          key={game.gameId}
          accessibilityRole="button"
          onPress={() =>
            goTo("/", `/(pages)/(user)/lottery?gameId=${encodeURIComponent(game.gameId)}&from=/`)
          }
          style={({ pressed }) => [styles.card, pressed && styles.pressed]}
        >
          <View style={styles.headerRow}>
            <Ionicons name="gift-outline" size={20} color={colors.primary} />
            <Text style={styles.game}>
              {localizeText(game.title, language)}
              {game.tableNumber !== null &&
                ` · ${t("drawings.table", { table: game.tableNumber })}`}
            </Text>
            <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
          </View>

          {game.results.map((result) => (
            <View key={result.id} style={styles.result}>
              <Text style={styles.name}>{localizeText(result.name, language)}</Text>
              {result.options.map((option, index) => {
                const description = localizeOptionText(
                  option.description,
                  option.descriptionTranslations,
                  language,
                );
                return (
                  <View key={`${option.id}-${index}`}>
                    <Text style={styles.option}>
                      {localizeOptionText(option.title, option.titleTranslations, language)}
                    </Text>
                    {!!description && (
                      <Text style={styles.description} numberOfLines={3}>
                        {description}
                      </Text>
                    )}
                  </View>
                );
              })}
            </View>
          ))}

          {game.photoIds.length > 0 && (
            <View style={styles.result}>
              <Image
                source={{
                  uri: storage.getFileViewURL(LOTTERY_BUCKET_ID, game.photoIds[0]).toString(),
                }}
                style={styles.photo}
                contentFit="cover"
              />
              <Text style={styles.name}>
                {t("drawings.photos", { count: game.photoIds.length })}
              </Text>
            </View>
          )}
        </Pressable>
      ))}
    </View>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    section: { gap: inset.tight },
    sectionLabel: { ...type.eyebrow, color: colors.textMuted },
    card: {
      gap: space[3],
      padding: inset.card,
      borderRadius: ui.cardRadius,
      borderWidth: 2,
      borderColor: colors.primary,
      backgroundColor: colors.surface,
    },
    pressed: { opacity: 0.7 },
    headerRow: { flexDirection: "row", alignItems: "center", gap: space[2] },
    game: { ...type.bodySmall, color: colors.textSecondary, flex: 1 },
    result: { gap: 2 },
    name: { ...type.bodySmall, color: colors.textSecondary },
    option: { ...type.h3, fontFamily: fonts.bodyBold, color: colors.text },
    description: { ...type.body, color: colors.text },
    photo: { width: "100%", height: 160, borderRadius: 8, backgroundColor: colors.surfaceHigh },
  });
}
