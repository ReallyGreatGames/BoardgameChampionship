import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, Text, View } from "react-native";
import { useTheme } from "@/lib/bootstrap/ThemeProvider";
import { BottomSheet } from "@/lib/components/ui/BottomSheet";
import { Button } from "@/lib/components/ui/Button";
import { EmptyState } from "@/lib/components/ui/EmptyState";
import { localizeText } from "@/lib/i18n/content";
import type { Player } from "@/lib/models/player";
import { useResultStore } from "@/lib/stores/appwrite/result-store";
import { useScheduleStore } from "@/lib/stores/appwrite/schedule-store";
import { useTableStore } from "@/lib/stores/appwrite/table-store";
import { space } from "@/lib/theme/spacing";
import { fonts, type } from "@/lib/theme/typography";
import { formatPoints, teamName } from "@/lib/utils";
import { resolvePlayerGameResult } from "@/lib/utils/player-results";

const NO_VALUE = "–";

type Props = {
  player: Player | null;
  onClose: () => void;
};

export function PlayerResultsSheet({ player, onClose }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const { t, i18n } = useTranslation(["tableOverview"]);
  const schedules = useScheduleStore((s) => s.collection);
  const tables = useTableStore((s) => s.collection);
  const results = useResultStore((s) => s.collection);

  const rows = useMemo(() => {
    if (!player) {
      return [];
    }
    return [...schedules]
      .filter((item) => !!item.gameId)
      .sort((a, b) => a.sortIndex - b.sortIndex)
      .map((item) => ({
        id: item.$id,
        title: localizeText(item.title, i18n.language),
        ...resolvePlayerGameResult(tables, results, item.gameId!, player.$id),
      }));
  }, [player, schedules, tables, results, i18n.language]);

  const counted = rows.filter((row) => row.points !== null);
  const totalPoints = counted.reduce((sum, row) => sum + (row.points ?? 0), 0);

  const heading = player
    ? [player.name, teamName(player)].filter(Boolean).join(" · ")
    : "";

  return (
    <BottomSheet
      visible={player !== null}
      onClose={onClose}
      title={heading}
      footer={
        <Button label={t("playerResults.close")} variant="secondary" onPress={onClose} />
      }
    >
      {rows.length === 0 ? (
        player && <EmptyState message={t("playerResults.noGames")} />
      ) : (
        <View style={styles.table}>
          <View style={[styles.row, styles.headerRow]}>
            <Text style={[styles.headerCell, styles.colGame]}>{t("playerResults.colGame")}</Text>
            <Text style={[styles.headerCell, styles.colTable]}>{t("playerResults.colTable")}</Text>
            <Text style={[styles.headerCell, styles.colPlace]}>{t("playerResults.colPlace")}</Text>
            <Text style={[styles.headerCell, styles.colScore]}>{t("playerResults.colScore")}</Text>
            <Text style={[styles.headerCell, styles.colPoints]}>{t("playerResults.colPoints")}</Text>
          </View>

          {rows.map((row) => (
            <View key={row.id} style={styles.row}>
              <View style={styles.colGame}>
                <Text style={styles.title} numberOfLines={2}>
                  {row.title}
                </Text>
                {row.status === "saved" && (
                  <Text style={styles.pending}>{t("playerResults.notSubmitted")}</Text>
                )}
              </View>
              <Text style={[styles.cell, styles.colTable]}>
                {row.table?.tableNumber ?? NO_VALUE}
              </Text>
              <Text style={[styles.cell, styles.colPlace]}>{row.placement ?? NO_VALUE}</Text>
              <Text style={[styles.cell, styles.colScore]}>
                {row.placement !== null ? row.score ?? NO_VALUE : NO_VALUE}
              </Text>
              <Text style={[styles.points, styles.colPoints]}>
                {row.points !== null ? formatPoints(row.points) : NO_VALUE}
              </Text>
            </View>
          ))}

          <View style={[styles.row, styles.totalRow]}>
            <Text style={[styles.title, styles.colGame]}>
              {t("playerResults.total", { played: counted.length, total: rows.length })}
            </Text>
            <Text style={[styles.points, styles.colPoints]}>{formatPoints(totalPoints)}</Text>
          </View>
        </View>
      )}
    </BottomSheet>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    table: {
      width: "100%",
      maxWidth: 640,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 10,
      overflow: "hidden",
      backgroundColor: colors.background,
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: space[2],
      paddingHorizontal: space[3],
      paddingVertical: space[2],
      borderTopWidth: 1,
      borderTopColor: colors.divider,
    },
    headerRow: {
      alignItems: "flex-end",
      borderTopWidth: 0,
      backgroundColor: colors.surfaceHigh,
    },
    totalRow: {
      backgroundColor: colors.surfaceHigh,
    },
    headerCell: {
      ...type.caption,
      fontWeight: "700",
      color: colors.textSecondary,
    },
    colGame: { flex: 1, minWidth: 0 },
    colTable: { width: 40, textAlign: "right" },
    colPlace: { width: 40, textAlign: "right" },
    colScore: { width: 52, textAlign: "right" },
    colPoints: { width: 56, textAlign: "right" },
    title: {
      ...type.bodySmall,
      fontFamily: fonts.bodyBold,
      color: colors.text,
    },
    cell: {
      ...type.bodySmall,
      color: colors.text,
    },
    points: {
      ...type.body,
      fontFamily: fonts.bodyBold,
      color: colors.primary,
    },
    pending: {
      ...type.caption,
      color: colors.textSecondary,
    },
  });
}
