import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Alert, StyleSheet, Text, View } from "react-native";
import { useTheme } from "@/lib/bootstrap/ThemeProvider";
import { CountBar } from "@/lib/components/statistics/CountBar";
import { HistogramChart } from "@/lib/components/statistics/HistogramChart";
import { Button } from "@/lib/components/ui/Button";
import { localizeOptionText } from "@/lib/i18n/content";
import type { ResultQuestion } from "@/lib/models/result-question";
import { useResultStore } from "@/lib/stores/appwrite/result-store";
import { useTableStore } from "@/lib/stores/appwrite/table-store";
import { useTimerSettingsStore } from "@/lib/stores/appwrite/timer-settings-store";
import { inset, space } from "@/lib/theme/spacing";
import { fonts, type } from "@/lib/theme/typography";
import { buildHistogram } from "@/lib/utils/histogram";
import {
  buildStatisticsExport,
  statisticsToCsv,
  summarizeQuestion,
} from "@/lib/utils/result-question-stats";
import { parseQuestions } from "@/lib/utils/result-questions";
import { saveTextFile } from "@/lib/utils/save-text-file";

const UTF8_BOM = "\uFEFF";

type Props = {
  gameId: string;
  gameName: string;
  onEdit: () => void;
};

export function QuestionStatistics({ gameId, gameName, onEdit }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const { t, i18n } = useTranslation(["resultQuestions"]);
  const results = useResultStore((s) => s.collection);
  const tables = useTableStore((s) => s.collection);
  const rawQuestions = useTimerSettingsStore(
    (s) => s.collection.find((g) => g.$id === gameId)?.resultQuestions,
  );

  const questions = useMemo(() => parseQuestions(rawQuestions), [rawQuestions]);
  const summaries = useMemo(
    () =>
      questions.map((question) => {
        const summary = summarizeQuestion(question, results, gameId);
        const isFreeNumber = summary.numbers !== null && question.options.length === 0;
        return {
          question,
          ...summary,
          histogram: isFreeNumber
            ? buildHistogram(summary.counts, question.type === "integer")
            : null,
        };
      }),
    [questions, results, gameId],
  );
  const hasResults = results.some((r) => r.gameId === gameId && r.submitted);

  const labelOf = (question: ResultQuestion) =>
    localizeOptionText(undefined, question.label, i18n.language);

  const formatNumber = (value: number) =>
    value.toLocaleString(i18n.language, { maximumFractionDigits: 2 });

  const formatExact = (value: number) =>
    value.toLocaleString(i18n.language, { maximumFractionDigits: 20 });

  const valueLabel = (question: ResultQuestion, value: string) => {
    if (question.type === "boolean") {
      return t(value === "true" ? "yes" : "no");
    }
    if (question.type === "string") {
      return value;
    }
    return formatExact(Number(value));
  };

  const download = async (format: "json" | "csv") => {
    const data = buildStatisticsExport({
      gameId,
      gameName,
      questions,
      labelOf,
      results,
      tables,
    });
    const slug = gameName.replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "") || gameId;
    try {
      if (format === "json") {
        await saveTextFile(`${slug}.json`, JSON.stringify(data, null, 2), "application/json");
      } else {
        await saveTextFile(`${slug}.csv`, UTF8_BOM + statisticsToCsv(data), "text/csv");
      }
    } catch (e: any) {
      Alert.alert(t("downloadFailed"), e?.message);
    }
  };

  return (
    <View style={styles.section}>
      <Text style={styles.sectionHeading}>{t("heading")}</Text>

      <View style={styles.actions}>
        <Button
          label={t("configure")}
          icon="create-outline"
          variant="secondary"
          onPress={onEdit}
        />
        <Button
          label={t("downloadCsv")}
          icon="download-outline"
          variant="secondary"
          onPress={() => download("csv")}
          disabled={!hasResults}
        />
        <Button
          label={t("downloadJson")}
          icon="download-outline"
          variant="secondary"
          onPress={() => download("json")}
          disabled={!hasResults}
        />
      </View>

      {questions.length === 0 && <Text style={styles.meta}>{t("noQuestions")}</Text>}

      {summaries.map(({ question, answered, counts, numbers, histogram }) => (
        <View key={question.id} style={styles.card}>
          <Text style={styles.label}>{labelOf(question)}</Text>
          <Text style={styles.meta}>
            {t(`scopes.${question.scope}`)} · {t("answers", { count: answered })}
          </Text>

          {numbers && (
            <View style={styles.numbers}>
              {(["min", "avg", "median", "max"] as const).map((key) => (
                <View key={key}>
                  <Text style={styles.meta}>{t(`numbers.${key}`)}</Text>
                  <Text style={styles.number}>{formatNumber(numbers[key])}</Text>
                </View>
              ))}
            </View>
          )}

          {histogram && (
            <HistogramChart
              histogram={histogram}
              formatValue={formatExact}
              accessibilityLabel={t("chartLabel", { question: labelOf(question) })}
            />
          )}

          {numbers && <Text style={styles.meta}>{t("numberCounts")}</Text>}
          {answered > 0 &&
            counts.map(({ value, count }) => (
              <CountBar
                key={value}
                label={valueLabel(question, value)}
                count={count}
                total={answered}
                showBar={!histogram}
              />
            ))}
        </View>
      ))}
    </View>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    section: {
      gap: space[3],
    },
    sectionHeading: {
      fontSize: 13,
      fontWeight: "600",
      textTransform: "uppercase",
      letterSpacing: 0.5,
      color: colors.accent,
    },
    actions: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: space[2],
    },
    card: {
      gap: space[2],
      padding: inset.card,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    label: {
      ...type.body,
      fontFamily: fonts.bodyBold,
      color: colors.text,
    },
    meta: {
      ...type.bodySmall,
      color: colors.textSecondary,
    },
    numbers: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: space[6],
    },
    number: {
      fontFamily: fonts.displayBold,
      fontSize: 22,
      lineHeight: 26,
      color: colors.text,
    },
  });
}
