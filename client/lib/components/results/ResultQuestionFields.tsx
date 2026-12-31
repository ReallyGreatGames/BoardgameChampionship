import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Platform, StyleSheet, Text, TextInput, View } from "react-native";
import { useTheme } from "@/lib/bootstrap/ThemeProvider";
import { ChipGroup } from "@/lib/components/ui/ChipGroup";
import { localizeOptionText } from "@/lib/i18n/content";
import type { ResultQuestion } from "@/lib/models/result-question";
import { inset, space } from "@/lib/theme/spacing";
import { fonts, type } from "@/lib/theme/typography";
import { ui } from "@/lib/theme/ui";
import {
  answerCount,
  answerState,
  type AnswerDrafts,
} from "@/lib/utils/result-questions";

const MAX_TEXT_LENGTH = 200;
const NUMBER_KEYBOARD = Platform.OS === "ios" ? "numbers-and-punctuation" : "numeric";

type Props = {
  questions: ResultQuestion[];
  answers: AnswerDrafts;
  playerNames: string[];
  disabled?: boolean;
  onChange: (questionId: string, index: number, value: string) => void;
};

export function ResultQuestionFields({
  questions,
  answers,
  playerNames,
  disabled = false,
  onChange,
}: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const { t, i18n } = useTranslation(["resultQuestions"]);

  const renderInput = (question: ResultQuestion, index: number, label: string) => {
    const value = answers[question.id]?.[index] ?? "";
    const isInvalid = answerState(question, value) === "invalid";
    const choices =
      question.type === "boolean"
        ? [
            { value: "true", label: t("yes") },
            { value: "false", label: t("no") },
          ]
        : question.options.map((option) => ({ value: option, label: option }));

    return (
      <View style={styles.inputColumn}>
        {choices.length > 0 ? (
          <View style={disabled && styles.disabled} pointerEvents={disabled ? "none" : "auto"}>
            <ChipGroup
              mode="select"
              options={choices}
              value={value}
              onChange={(next) => onChange(question.id, index, next === value ? "" : next)}
            />
          </View>
        ) : (
          <TextInput
            style={[styles.input, isInvalid && styles.inputInvalid]}
            value={value}
            onChangeText={(next) => onChange(question.id, index, next)}
            editable={!disabled}
            accessibilityLabel={label}
            maxLength={MAX_TEXT_LENGTH}
            keyboardType={question.type === "string" ? "default" : NUMBER_KEYBOARD}
          />
        )}
        {isInvalid && (
          <Text style={styles.error}>
            {question.options.length > 0
              ? t("invalidOption")
              : t(question.type === "integer" ? "invalidInteger" : "invalidDecimal")}
          </Text>
        )}
      </View>
    );
  };

  if (questions.length === 0) {
    return null;
  }

  return (
    <View style={styles.card}>
      <Text style={styles.heading}>{t("heading")}</Text>
      {questions.map((question) => {
        const label = localizeOptionText(undefined, question.label, i18n.language);
        return (
          <View key={question.id} style={styles.question}>
            <Text style={styles.label}>
              {label}
              {question.required && <Text style={styles.required}> *</Text>}
            </Text>
            {question.scope === "table"
              ? renderInput(question, 0, label)
              : Array.from({ length: answerCount(question) }, (_, i) => (
                  <View key={i} style={styles.playerRow}>
                    <Text style={styles.playerName} numberOfLines={2}>
                      {playerNames[i]}
                    </Text>
                    {renderInput(question, i, `${label}: ${playerNames[i]}`)}
                  </View>
                ))}
          </View>
        );
      })}
    </View>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    card: {
      gap: space[5],
      padding: inset.card,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
    },
    heading: {
      ...type.eyebrow,
      color: colors.textMuted,
    },
    question: {
      gap: space[2],
    },
    label: {
      ...type.body,
      fontFamily: fonts.bodyBold,
      color: colors.text,
    },
    required: {
      color: colors.error,
    },
    playerRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: space[3],
    },
    playerName: {
      ...type.bodySmall,
      color: colors.textSecondary,
      width: 96,
    },
    inputColumn: {
      flexGrow: 1,
      flexShrink: 1,
      gap: space[1],
    },
    input: {
      ...type.body,
      color: colors.text,
      backgroundColor: colors.surfaceHigh,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: ui.inputRadius,
      paddingVertical: space[2],
      paddingHorizontal: space[3],
    },
    inputInvalid: {
      borderColor: colors.error,
    },
    error: {
      ...type.caption,
      color: colors.error,
    },
    disabled: {
      opacity: ui.disabledOpacity,
    },
  });
}
