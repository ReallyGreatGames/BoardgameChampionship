import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, Switch, Text, TextInput, View } from "react-native";
import { ID } from "@/lib/appwrite";
import { useTheme } from "@/lib/bootstrap/ThemeProvider";
import { BottomSheet, makeSheetStyles } from "@/lib/components/ui/BottomSheet";
import { Button } from "@/lib/components/ui/Button";
import { ChipGroup } from "@/lib/components/ui/ChipGroup";
import { DialogProvider, useDialog } from "@/lib/components/ui/Dialog";
import { FormField } from "@/lib/components/ui/FormField";
import { localizeOptionText } from "@/lib/i18n/content";
import type {
  ResultQuestion,
  ResultQuestionScope,
  ResultQuestionType,
} from "@/lib/models/result-question";
import { useTimerSettingsStore } from "@/lib/stores/appwrite/timer-settings-store";
import { inset, space } from "@/lib/theme/spacing";
import { type } from "@/lib/theme/typography";
import { normalizeOptions } from "@/lib/utils/result-questions";

const TYPES: ResultQuestionType[] = ["boolean", "string", "integer", "decimal"];
const SCOPES: ResultQuestionScope[] = ["table", "player"];

type Draft = Omit<ResultQuestion, "options"> & { optionsText: string };

type Props = {
  gameId: string;
  gameName: string;
  questions: ResultQuestion[];
  onClose: () => void;
};

function RemoveQuestionButton({
  question,
  onRemove,
}: {
  question: string;
  onRemove: () => void;
}) {
  const { t } = useTranslation(["resultQuestions"]);
  const { confirm } = useDialog();

  const handlePress = async () => {
    const ok = await confirm({
      title: t("editor.confirmRemove.title"),
      message: [question, t("editor.confirmRemove.message")].filter(Boolean).join("\n\n"),
      confirmLabel: t("editor.remove"),
      cancelLabel: t("editor.confirmRemove.cancel"),
      destructive: true,
    });
    if (ok) {
      onRemove();
    }
  };

  return (
    <Button
      label={t("editor.remove")}
      icon="trash-outline"
      variant="ghost"
      onPress={handlePress}
    />
  );
}

export function ResultQuestionsModal({ gameId, gameName, questions, onClose }: Props) {
  const { colors } = useTheme();
  const sheetStyles = useMemo(() => makeSheetStyles(colors), [colors]);
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const { t, i18n } = useTranslation(["resultQuestions"]);
  const update = useTimerSettingsStore((s) => s.update);

  const [drafts, setDrafts] = useState<Draft[]>(() =>
    questions.map(({ options, ...rest }) => ({ ...rest, optionsText: options.join("\n") })),
  );
  const [saving, setSaving] = useState(false);

  const invalidOptions = (draft: Draft) =>
    normalizeOptions(draft.type, draft.optionsText).invalid;
  const hasLabel = (draft: Draft) => !!(draft.label.de?.trim() || draft.label.en?.trim());
  const isValid = drafts.every((d) => hasLabel(d) && invalidOptions(d).length === 0);

  const change = (id: string, patch: Partial<Draft>) =>
    setDrafts((prev) => prev.map((d) => (d.id === id ? { ...d, ...patch } : d)));

  const add = () =>
    setDrafts((prev) => [
      ...prev,
      {
        id: ID.unique(),
        label: { de: "", en: "" },
        type: "boolean",
        scope: "table",
        required: false,
        optionsText: "",
      },
    ]);

  const moveUp = (index: number) =>
    setDrafts((prev) => {
      const next = [...prev];
      [next[index - 1], next[index]] = [next[index], next[index - 1]];
      return next;
    });

  const handleSave = async () => {
    if (!isValid || saving) {
      return;
    }
    setSaving(true);
    try {
      const next: ResultQuestion[] = drafts.map(({ optionsText, ...draft }) => ({
        ...draft,
        label: { de: draft.label.de?.trim() ?? "", en: draft.label.en?.trim() ?? "" },
        options: normalizeOptions(draft.type, optionsText).options,
      }));
      if (await update({ $id: gameId, resultQuestions: JSON.stringify(next) })) {
        onClose();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <BottomSheet
      visible
      onClose={onClose}
      title={t("editor.title", { game: gameName })}
      footer={
        <Button
          label={t("editor.save")}
          onPress={handleSave}
          disabled={!isValid}
          loading={saving}
        />
      }
    >
      {drafts.length === 0 && <Text style={styles.hint}>{t("editor.empty")}</Text>}

      <DialogProvider>
        {drafts.map((draft, index) => {
          const invalid = invalidOptions(draft);
          return (
            <View key={draft.id} style={styles.card}>
              <FormField
                icon="help-circle-outline"
                label={t("editor.labelDe")}
                error={hasLabel(draft) ? undefined : t("editor.labelMissing")}
              >
                <TextInput
                  style={sheetStyles.input}
                  value={draft.label.de}
                  onChangeText={(de) => change(draft.id, { label: { ...draft.label, de } })}
                  maxLength={120}
                />
              </FormField>
              <FormField icon="help-circle-outline" label={t("editor.labelEn")}>
                <TextInput
                  style={sheetStyles.input}
                  value={draft.label.en}
                  onChangeText={(en) => change(draft.id, { label: { ...draft.label, en } })}
                  maxLength={120}
                />
              </FormField>

              <FormField icon="options-outline" label={t("editor.type")}>
                <ChipGroup
                  mode="select"
                  options={TYPES.map((value) => ({ value, label: t(`types.${value}`) }))}
                  value={draft.type}
                  onChange={(value) => change(draft.id, { type: value })}
                />
              </FormField>

              <FormField icon="people-outline" label={t("editor.scope")}>
                <ChipGroup
                  mode="select"
                  options={SCOPES.map((value) => ({ value, label: t(`scopes.${value}`) }))}
                  value={draft.scope}
                  onChange={(value) => change(draft.id, { scope: value })}
                />
              </FormField>

              {draft.type !== "boolean" && (
                <FormField
                  icon="list-outline"
                  label={t("editor.options")}
                  error={
                    invalid.length > 0
                      ? t("editor.optionsInvalid", { values: invalid.join(", ") })
                      : undefined
                  }
                >
                  <TextInput
                    style={[sheetStyles.input, styles.optionsInput]}
                    value={draft.optionsText}
                    onChangeText={(optionsText) => change(draft.id, { optionsText })}
                    placeholder={t("editor.optionsPlaceholder")}
                    placeholderTextColor={colors.textPlaceholder}
                    multiline
                  />
                </FormField>
              )}

              <View style={styles.switchRow}>
                <Text style={styles.switchLabel}>{t("editor.required")}</Text>
                <Switch
                  value={draft.required}
                  onValueChange={(required) => change(draft.id, { required })}
                  trackColor={{ false: colors.border, true: colors.accent }}
                  thumbColor={colors.text}
                />
              </View>

              <View style={styles.actions}>
                <Button
                  label={t("editor.moveUp")}
                  icon="arrow-up-outline"
                  variant="ghost"
                  onPress={() => moveUp(index)}
                  disabled={index === 0}
                />
                <RemoveQuestionButton
                  question={localizeOptionText(undefined, draft.label, i18n.language).trim()}
                  onRemove={() => setDrafts((prev) => prev.filter((d) => d.id !== draft.id))}
                />
              </View>
            </View>
          );
        })}
      </DialogProvider>

      <Button label={t("editor.add")} icon="add" variant="secondary" onPress={add} />
      {drafts.length > 0 && <Text style={styles.hint}>{t("editor.changeHint")}</Text>}
    </BottomSheet>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    card: {
      gap: space[4],
      padding: inset.card,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.background,
    },
    optionsInput: {
      minHeight: 88,
      textAlignVertical: "top",
    },
    switchRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: space[3],
    },
    switchLabel: {
      ...type.body,
      color: colors.text,
      flex: 1,
    },
    actions: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "flex-end",
      gap: space[2],
    },
    hint: {
      ...type.bodySmall,
      color: colors.textSecondary,
    },
  });
}
