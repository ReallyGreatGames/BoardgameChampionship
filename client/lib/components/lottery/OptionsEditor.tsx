import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { ID } from "@/lib/appwrite";
import { useTheme } from "@/lib/bootstrap/ThemeProvider";
import { Button } from "@/lib/components/ui/Button";
import { ContentLanguage, localizeOptionText } from "@/lib/i18n/content";
import type { LotteryOption } from "@/lib/models/options-lottery";
import { inset } from "@/lib/theme/spacing";
import { fonts, type } from "@/lib/theme/typography";
import { ui } from "@/lib/theme/ui";

type Props = {
  options: LotteryOption[];
  onChange: (options: LotteryOption[]) => void;
  onRemove: (id: string) => void;
};

const LANGUAGES: ContentLanguage[] = ["de", "en"];

export function emptyOption(): LotteryOption {
  return { id: ID.unique(), title: "", description: "", weight: 1, maxPerTable: 1 };
}

export function OptionsEditor({ options, onChange, onRemove }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const { t, i18n } = useTranslation(["lotteryOptions"]);
  const [openId, setOpenId] = useState(
    () => options.find((option) => !option.title.trim())?.id ?? null,
  );

  const patch = (id: string, changes: Partial<LotteryOption>) =>
    onChange(options.map((option) => (option.id === id ? { ...option, ...changes } : option)));

  const patchText = (
    option: LotteryOption,
    field: "title" | "description",
    language: ContentLanguage,
    value: string,
  ) => {
    const key = field === "title" ? "titleTranslations" : "descriptionTranslations";
    const translations = { ...option[key], [language]: value };
    patch(option.id, {
      [field]: translations.de || translations.en || "",
      [key]: translations,
    });
  };

  const addOption = () => {
    const option = emptyOption();
    onChange([...options, option]);
    setOpenId(option.id);
  };

  const textFields = (option: LotteryOption, field: "title" | "description") => {
    const label = t(field === "title" ? "optionTitleLabel" : "optionDescriptionLabel");
    const translations =
      field === "title" ? option.titleTranslations : option.descriptionTranslations;
    return (
      <View style={styles.field}>
        <Text style={styles.fieldLabel}>{label}</Text>
        {LANGUAGES.map((language) => {
          const languageLabel = t(language === "de" ? "germanLabel" : "englishLabel");
          return (
            <TextInput
              key={language}
              accessibilityLabel={`${label} ${languageLabel}`}
              style={styles.input}
              value={translations?.[language] ?? option[field] ?? ""}
              onChangeText={(value) => patchText(option, field, language, value)}
              placeholder={languageLabel}
              placeholderTextColor={colors.textPlaceholder}
            />
          );
        })}
      </View>
    );
  };

  const numberField = (option: LotteryOption, field: "weight" | "maxPerTable") => {
    const label = t(field === "weight" ? "optionWeightLabel" : "optionMaxPerTableLabel");
    return (
      <View style={[styles.field, styles.numberField]}>
        <Text style={styles.fieldLabel}>{label}</Text>
        <TextInput
          accessibilityLabel={label}
          style={styles.input}
          value={String(option[field])}
          onChangeText={(value) => patch(option.id, { [field]: parseInt(value, 10) || 0 })}
          keyboardType="number-pad"
          selectTextOnFocus
        />
      </View>
    );
  };

  return (
    <View style={styles.list}>
      {options.map((option) => {
        const isOpen = option.id === openId;
        const title = localizeOptionText(option.title, option.titleTranslations, i18n.language);
        const isInvalid = !option.title.trim() || option.weight < 1 || option.maxPerTable < 1;
        return (
          <View key={option.id} style={[styles.card, isInvalid && styles.cardInvalid]}>
            <Pressable
              accessibilityRole="button"
              aria-expanded={isOpen}
              onPress={() => setOpenId(isOpen ? null : option.id)}
              style={({ pressed }) => [styles.header, pressed && styles.pressed]}
            >
              <View style={styles.headerText}>
                <Text style={styles.title} numberOfLines={1}>
                  {title || t("untitledOption")}
                </Text>
                <Text style={styles.summary}>
                  {t("optionSummary", { weight: option.weight, max: option.maxPerTable })}
                </Text>
              </View>
              <Ionicons
                name={isOpen ? "chevron-up" : "chevron-down"}
                size={18}
                color={colors.textSecondary}
              />
            </Pressable>

            {isOpen && (
              <View style={styles.form}>
                {textFields(option, "title")}
                {textFields(option, "description")}
                <View style={styles.numbers}>
                  {numberField(option, "weight")}
                  {numberField(option, "maxPerTable")}
                </View>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => onRemove(option.id)}
                  style={styles.remove}
                >
                  <Ionicons name="trash-outline" size={18} color={colors.error} />
                  <Text style={styles.removeText}>{t("removeOption")}</Text>
                </Pressable>
              </View>
            )}
          </View>
        );
      })}
      <Button label={t("addOption")} icon="add" variant="secondary" onPress={addOption} />
    </View>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    list: { gap: inset.tight },
    card: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: ui.cardRadius,
    },
    cardInvalid: { borderColor: colors.error },
    header: {
      flexDirection: "row",
      alignItems: "center",
      gap: inset.tight,
      minHeight: 56,
      paddingHorizontal: inset.card,
      paddingVertical: 8,
    },
    pressed: { opacity: 0.7 },
    headerText: { flex: 1, minWidth: 0 },
    title: { ...type.body, fontFamily: fonts.bodyBold, color: colors.text },
    summary: { ...type.bodySmall, color: colors.textSecondary },
    form: { gap: inset.list, paddingHorizontal: inset.card, paddingBottom: inset.card },
    field: { gap: 6 },
    fieldLabel: {
      ...type.caption,
      color: colors.textMuted,
      textTransform: "uppercase",
      letterSpacing: 0.5,
    },
    input: {
      ...type.body,
      color: colors.text,
      backgroundColor: colors.surfaceHigh,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: ui.inputRadius,
      paddingVertical: 8,
      paddingHorizontal: 10,
    },
    numbers: { flexDirection: "row", gap: inset.tight },
    numberField: { flex: 1, minWidth: 0 },
    remove: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      minHeight: 44,
    },
    removeText: { ...type.button, color: colors.error },
  });
}
