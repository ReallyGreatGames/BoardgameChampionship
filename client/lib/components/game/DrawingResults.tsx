import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, Text, View } from "react-native";
import { LOTTERY_BUCKET_ID, storage } from "@/lib/appwrite";
import { usePlayer } from "@/lib/bootstrap/PlayerProvider";
import { useTheme } from "@/lib/bootstrap/ThemeProvider";
import { FeatureFlagSlugs } from "@/lib/feature-flags/feature-flag-slugs";
import { useFeatureFlags } from "@/lib/feature-flags/useFeatureFlags";
import { localizeOptionText, localizeText } from "@/lib/i18n/content";
import { useLotteryStore } from "@/lib/stores/appwrite/lottery-store";
import { useOptionsLotteryStore } from "@/lib/stores/appwrite/options-lottery-store";
import { useTableStore } from "@/lib/stores/appwrite/table-store";
import { space } from "@/lib/theme/spacing";
import { fonts, type } from "@/lib/theme/typography";
import { ui } from "@/lib/theme/ui";
import { resolvePlayerDrawings } from "@/lib/utils/player-drawings";

type Props = {
  gameId: string;
};

export function DrawingResults({ gameId }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const { t, i18n } = useTranslation(["game"]);
  const { player } = usePlayer();
  const isFeatureEnabled = useFeatureFlags();
  const tables = useTableStore((s) => s.collection);
  const optionsRows = useOptionsLotteryStore((s) => s.collection);
  const photos = useLotteryStore((s) => s.collection);

  const playerId = player?.$id;
  const drawings = useMemo(
    () =>
      playerId
        ? resolvePlayerDrawings({ gameId, playerId, tables, optionsRows, photos })
        : null,
    [gameId, playerId, tables, optionsRows, photos],
  );

  if (!drawings || !isFeatureEnabled(FeatureFlagSlugs.LOTTERY)) {
    return null;
  }

  return (
    <View style={styles.box}>
      <Ionicons name="gift-outline" size={22} color={colors.primary} />
      <View style={styles.body}>
        {drawings.results.map((result) => (
          <View key={result.id}>
            <Text style={styles.name}>{localizeText(result.name, i18n.language)}</Text>
            {result.options.map((option, index) => {
              const description = localizeOptionText(
                option.description,
                option.descriptionTranslations,
                i18n.language,
              );
              return (
                <View key={`${option.id}-${index}`}>
                  <Text style={styles.option}>
                    {localizeOptionText(option.title, option.titleTranslations, i18n.language)}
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
        {drawings.photoIds.length > 0 && (
          <View style={styles.photoBlock}>
            <Image
              source={{
                uri: storage.getFileViewURL(LOTTERY_BUCKET_ID, drawings.photoIds[0]).toString(),
              }}
              style={styles.photo}
              contentFit="cover"
            />
            <Text style={styles.photoLabel}>
              {t("drawings.photos", { count: drawings.photoIds.length })}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    box: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: space[3],
      padding: space[3],
      borderRadius: ui.cardRadius,
      backgroundColor: colors.surfaceHigh,
    },
    body: { flex: 1, minWidth: 0, gap: space[2] },
    name: { ...type.h3, fontFamily: fonts.bodyBold, color: colors.text },
    option: { ...type.bodySmall, color: colors.textSecondary },
    description: { ...type.bodySmall, color: colors.text },
    photoBlock: { gap: space[1] },
    photo: { width: "100%", height: 180, borderRadius: 8, backgroundColor: colors.border },
    photoLabel: { ...type.bodySmall, color: colors.textSecondary },
  });
}
