import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert, StyleSheet, Text, View } from "react-native";
import { useTheme } from "@/lib/bootstrap/ThemeProvider";
import { ResultQuestionsModal } from "@/lib/components/admin/ResultQuestionsModal";
import { Button } from "@/lib/components/ui/Button";
import { localizeOptionText } from "@/lib/i18n/content";
import type { ResultQuestion } from "@/lib/models/result-question";
import { useResultStore } from "@/lib/stores/appwrite/result-store";
import { useTableStore } from "@/lib/stores/appwrite/table-store";
import { useTimerSettingsStore } from "@/lib/stores/appwrite/timer-settings-store";
import { inset, space } from "@/lib/theme/spacing";
import { fonts, type } from "@/lib/theme/typography";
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
};

export function QuestionStatistics({ gameId, gameName }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const { t, i18n } = useTranslation(["resultQuestions"]);
  const results = useResultStore((s) => s.collection);
  const tables = useTableStore((s) => s.collection);
  const rawQuestions = useTimerSettingsStore(
    (s) => s.collection.find((g) => g.$id === gameId)?.resultQuestions,
  );
  const [editing, setEditing] = useState(false);

  const questions = useMemo(() => parseQuestions(rawQuestions), [rawQuestions]);
  const summaries = useMemo(
    () => questions.map((q) => ({ question: q, ...summarizeQuestion(q, results, gameId) })),
    [questions, results, gameId],
  );
  const hasResults = results.some((r) => r.gameId === gameId && r.submitted);

  const labelOf = (question: ResultQuestion) =>
    localizeOptionText(undefined, question.label, i18n.language);

  const formatNumber = (value: number) =>
    value.toLocaleString(i18n.language, { maximumFractionDigits: 2 });

  const valueLabel = (question: ResultQuestion, value: string) =>
    question.type === "boolean" ? t(value === "true" ? "yes" : "no") : value;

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
          onPress={() => setEditing(true)}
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

      {summaries.map(({ question, answered, counts, numbers }) => (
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

          {answered > 0 &&
            counts.map(({ value, count }) => (
              <View key={value} style={styles.countRow}>
                <Text style={styles.countLabel}>{valueLabel(question, value)}</Text>
                <Text style={styles.countValue}>
                  {count} · {Math.round((count / answered) * 100)}%
                </Text>
              </View>
            ))}
        </View>
      ))}

      {editing && (
        <ResultQuestionsModal
          gameId={gameId}
          gameName={gameName}
          questions={questions}
          onClose={() => setEditing(false)}
        />
      )}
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
    countRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      gap: space[3],
    },
    countLabel: {
      ...type.body,
      color: colors.text,
      flex: 1,
    },
    countValue: {
      ...type.body,
      color: colors.textSecondary,
    },
  });
}
