import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useTheme } from "@/lib/bootstrap/ThemeProvider";
import { Button } from "@/lib/components/ui/Button";
import { ChipGroup } from "@/lib/components/ui/ChipGroup";
import { useDialog } from "@/lib/components/ui/Dialog";
import { FormField } from "@/lib/components/ui/FormField";
import { useMessageOfTheDay } from "@/lib/hooks/useMessageOfTheDay";
import { readLocalizedText, writeLocalizedText } from "@/lib/i18n/content";
import { useMessageStore } from "@/lib/stores/appwrite/message-store";
import { inset, space } from "@/lib/theme/spacing";
import { type } from "@/lib/theme/typography";
import { ui } from "@/lib/theme/ui";
import { expiryFromMinutes } from "@/lib/utils/message-of-the-day";

const MAX_LENGTH = 500;
const DURATIONS = ["0", "15", "30", "60", "120"];

export function MessageTab() {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const { t, i18n } = useTranslation(["messageOfTheDay"]);
  const { confirm } = useDialog();
  const publish = useMessageStore((s) => s.publish);
  const clear = useMessageStore((s) => s.clear);
  const current = useMessageOfTheDay();

  const [german, setGerman] = useState("");
  const [english, setEnglish] = useState("");
  const [duration, setDuration] = useState("0");
  const [busy, setBusy] = useState(false);

  const isEmpty = !german.trim() && !english.trim();
  const currentText = current ? readLocalizedText(current.text) : null;

  const formatTime = (iso: string) =>
    new Date(iso).toLocaleTimeString(i18n.language, {
      hour: "2-digit",
      minute: "2-digit",
    });

  const handlePublish = async () => {
    if (isEmpty || busy) {
      return;
    }
    setBusy(true);
    try {
      const published = await publish(
        writeLocalizedText({ de: german, en: english }),
        expiryFromMinutes(Number(duration), Date.now()),
      );
      if (published) {
        setGerman("");
        setEnglish("");
        setDuration("0");
      }
    } finally {
      setBusy(false);
    }
  };

  const handleClear = async () => {
    const ok = await confirm({
      title: t("confirmClear.title"),
      message: t("confirmClear.message"),
      confirmLabel: t("confirmClear.confirm"),
      cancelLabel: t("confirmClear.cancel"),
      destructive: true,
    });
    if (!ok) {
      return;
    }
    setBusy(true);
    try {
      await clear();
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.card}>
        <Text style={styles.cardHeading}>{t("current")}</Text>
        {current && currentText ? (
          <>
            {[...new Set([currentText.de, currentText.en])].filter(Boolean).map((text) => (
              <Text key={text} style={styles.currentText}>
                {text}
              </Text>
            ))}
            <Text style={styles.meta}>
              {t("publishedAt", { time: formatTime(current.publishedAt) })}
              {" · "}
              {current.expiresAt
                ? t("expiresAt", { time: formatTime(current.expiresAt) })
                : t("noExpiry")}
            </Text>
            <Button
              label={t("clear")}
              icon="trash-outline"
              variant="secondary"
              onPress={handleClear}
              disabled={busy}
            />
          </>
        ) : (
          <Text style={styles.meta}>{t("none")}</Text>
        )}
      </View>

      <FormField icon="language-outline" label={t("german")}>
        <TextInput
          style={styles.input}
          value={german}
          onChangeText={setGerman}
          placeholder={t("placeholder")}
          placeholderTextColor={colors.textPlaceholder}
          maxLength={MAX_LENGTH}
          multiline
        />
      </FormField>

      <FormField icon="language-outline" label={t("english")}>
        <TextInput
          style={styles.input}
          value={english}
          onChangeText={setEnglish}
          placeholder={t("placeholder")}
          placeholderTextColor={colors.textPlaceholder}
          maxLength={MAX_LENGTH}
          multiline
        />
      </FormField>
      <Text style={styles.meta}>{t("languageHint")}</Text>

      <FormField icon="time-outline" label={t("visibleFor")}>
        <ChipGroup
          mode="select"
          options={DURATIONS.map((value) => ({
            value,
            label: value === "0" ? t("untilCleared") : t("minutes", { minutes: value }),
          }))}
          value={duration}
          onChange={setDuration}
        />
      </FormField>

      <Button
        label={current ? t("replace") : t("publish")}
        icon="megaphone-outline"
        onPress={handlePublish}
        disabled={isEmpty}
        loading={busy}
      />
    </ScrollView>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    content: {
      gap: space[5],
      paddingBottom: inset.screenBottom,
    },
    card: {
      gap: space[3],
      padding: inset.card,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    cardHeading: {
      ...type.eyebrow,
      color: colors.accent,
    },
    currentText: {
      ...type.body,
      color: colors.text,
    },
    meta: {
      ...type.bodySmall,
      color: colors.textSecondary,
    },
    input: {
      ...type.body,
      color: colors.text,
      backgroundColor: colors.surfaceHigh,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: ui.inputRadius,
      paddingVertical: 10,
      paddingHorizontal: inset.card,
      minHeight: 88,
      textAlignVertical: "top",
    },
  });
}
