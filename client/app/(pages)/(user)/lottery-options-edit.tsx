import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/bootstrap/ThemeProvider";
import { DrawTab } from "@/lib/components/lottery/DrawTab";
import { emptyOption, OptionsEditor } from "@/lib/components/lottery/OptionsEditor";
import { TableRulesEditor } from "@/lib/components/lottery/TableRulesEditor";
import { BackButton } from "@/lib/components/ui/BackButton";
import { Button } from "@/lib/components/ui/Button";
import { useDialog } from "@/lib/components/ui/Dialog";
import { TabBar } from "@/lib/components/ui/TabBar";
import {
  LotteryConfigInput,
  useOptionsLotteryActions,
} from "@/lib/hooks/useOptionsLotteryActions";
import { useRequireAuth } from "@/lib/hooks/useRequireAuth";
import { LotteryOption, LotteryTableRule, OptionsLottery } from "@/lib/models/options-lottery";
import { useOptionsLotteryStore } from "@/lib/stores/appwrite/options-lottery-store";
import { useTableStore } from "@/lib/stores/appwrite/table-store";
import { inset, space } from "@/lib/theme/spacing";
import { type } from "@/lib/theme/typography";
import { ui } from "@/lib/theme/ui";
import { validateLotteryConfig } from "@/lib/utils/lottery-draw";
import { removeOptionFromRules, validateTableRules } from "@/lib/utils/lottery-table-rules";
import { parseOptionsLottery } from "@/lib/utils/options-lottery";
import { goBackTo, goTo } from "@/lib/utils/navigation";
import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { resolveGameId } from "@/lib/utils";
import { localizeText, readLocalizedText, writeLocalizedText } from "@/lib/i18n/content";

type EditorTab = "settings" | "options" | "tableRules" | "draw";

function tabForError(code: string): EditorTab {
  if (code === "invalid-pulls-per-table") {
    return "settings";
  }
  return code.startsWith("rule-") ? "tableRules" : "options";
}

export default function LotteryOptionsEditScreen() {
  useRequireAuth();
  const { gameId, instanceId, draft, from } = useLocalSearchParams<{
    gameId: string;
    instanceId?: string;
    draft?: string;
    from?: string;
  }>();
  const { isAdmin } = useAuth();
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const rows = useOptionsLotteryStore((s) => s.collection);
  const tables = useTableStore((s) => s.collection);

  const instance = useMemo(() => {
    const row = rows.find((r) => r.$id === instanceId);
    return row ? parseOptionsLottery(row) : null;
  }, [rows, instanceId]);

  const tableNumbers = useMemo(
    () =>
      tables
        .filter((tbl) => resolveGameId(tbl.game) === gameId)
        .map((tbl) => tbl.tableNumber)
        .sort((a, b) => a - b),
    [tables, gameId],
  );

  const backToLottery = () =>
    goBackTo(from ?? `/(pages)/(user)/lottery?gameId=${gameId}`);

  if (!isAdmin) {
    return <Redirect href={`/(pages)/(user)/lottery?gameId=${gameId}`} />;
  }

  return (
    <LotteryOptionsEditForm
      key={draft ?? instanceId ?? "new"}
      gameId={gameId}
      draft={draft}
      from={from}
      instance={instance}
      tableNumbers={tableNumbers}
      colors={colors}
      styles={styles}
      backToLottery={backToLottery}
    />
  );
}

function LotteryOptionsEditForm({
  gameId,
  draft,
  from,
  instance,
  tableNumbers,
  colors,
  styles,
  backToLottery,
}: {
  gameId: string;
  draft?: string;
  from?: string;
  instance: OptionsLottery | null;
  tableNumbers: number[];
  colors: ReturnType<typeof useTheme>["colors"];
  styles: ReturnType<typeof makeStyles>;
  backToLottery: () => void;
}) {
  const { t, i18n } = useTranslation(["lotteryOptions"]);
  const { confirm } = useDialog();
  const actions = useOptionsLotteryActions();
  const insets = useSafeAreaInsets();

  const selfHref =
    `/(pages)/(user)/lottery-options-edit?gameId=${gameId}` +
    (instance ? `&instanceId=${instance.$id}` : "") +
    (draft ? `&draft=${draft}` : "");

  const initialName = readLocalizedText(instance?.name);
  const [nameDe, setNameDe] = useState(initialName.de ?? "");
  const [nameEn, setNameEn] = useState(initialName.en ?? "");
  const [pullsPerTable, setPullsPerTable] = useState(String(instance?.pullsPerTable ?? 1));
  const [sameForAllTables, setSameForAllTables] = useState(instance?.sameForAllTables ?? false);
  const [options, setOptions] = useState<LotteryOption[]>(instance?.options ?? [emptyOption()]);
  const [tableRules, setTableRules] = useState<LotteryTableRule[]>(instance?.tableRules ?? []);
  const [tab, setTab] = useState<EditorTab>(instance ? "draw" : "settings");

  const pullsPerTableNumber = parseInt(pullsPerTable, 10) || 0;
  const validationError = useMemo(() => {
    const configError = validateLotteryConfig(options, pullsPerTableNumber);
    if (configError) {
      return configError;
    }
    const code = validateTableRules(tableRules, options, pullsPerTableNumber);
    return code ? { code, meta: undefined } : null;
  }, [options, pullsPerTableNumber, tableRules]);
  const name = writeLocalizedText({ de: nameDe, en: nameEn });
  const isSaved =
    !!instance &&
    writeLocalizedText(initialName) === name &&
    instance.pullsPerTable === pullsPerTableNumber &&
    instance.sameForAllTables === sameForAllTables &&
    JSON.stringify(instance.options) === JSON.stringify(options) &&
    JSON.stringify(instance.tableRules) === JSON.stringify(tableRules);
  const errorTab = validationError ? tabForError(validationError.code) : null;
  const title = localizeText(name, i18n.language);

  async function removeOption(id: string) {
    if (instance && !actions.canRemoveOption(instance, id)) {
      await confirm({
        title: t("removeOption"),
        message: t("removeOptionBlocked"),
        cancelLabel: null,
      });
      return;
    }
    setOptions((prev) => prev.filter((o) => o.id !== id));
    setTableRules((prev) => removeOptionFromRules(prev, id));
  }

  async function handleSave() {
    if (validationError) {
      return;
    }
    const config: LotteryConfigInput = {
      name,
      pullsPerTable: pullsPerTableNumber,
      sameForAllTables,
      options,
      tableRules,
    };
    if (instance) {
      await actions.update(instance, config);
    } else {
      const created = await actions.create(gameId, config);
      if (created) {
        setTab("draw");
        router.replace(
          (`/(pages)/(user)/lottery-options-edit?gameId=${gameId}&draft=${draft}&instanceId=${created.$id}` +
            (from ? `&from=${encodeURIComponent(from)}` : "")) as any,
        );
      }
    }
  }

  async function handleDelete() {
    if (!instance) {
      return;
    }
    const ok = await actions.remove(instance, {
      title: t("deleteConfirm.title"),
      message: t("deleteConfirm.message"),
      confirmLabel: t("deleteConfirm.confirm"),
      cancelLabel: t("deleteConfirm.cancel"),
      destructive: true,
    });
    if (ok) {
      backToLottery();
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <BackButton onPress={backToLottery} />
        <Text style={styles.title} numberOfLines={1}>
          {title || t(instance ? "editTitleExisting" : "editTitleNew")}
        </Text>
      </View>
      <TabBar
        active={tab}
        onChange={setTab}
        tabs={[
          {
            key: "settings",
            icon: "settings-outline",
            label: t("tabs.settings"),
            hasError: errorTab === "settings",
          },
          {
            key: "options",
            icon: "list-outline",
            label: t("tabs.options"),
            hasError: errorTab === "options",
          },
          {
            key: "tableRules",
            icon: "grid-outline",
            label: t("tabs.tableRules"),
            hasError: errorTab === "tableRules",
          },
          { key: "draw", icon: "shuffle", label: t("tabs.draw"), disabled: !instance },
        ]}
      />

      <ScrollView
        key={tab}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {tab === "settings" && (
          <>
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>{t("nameLabel")}</Text>
              <TextInput
                style={styles.input}
                value={nameDe}
                onChangeText={setNameDe}
                placeholder={t("namePlaceholderDe")}
                placeholderTextColor={colors.textPlaceholder}
              />
              <TextInput
                style={styles.input}
                value={nameEn}
                onChangeText={setNameEn}
                placeholder={t("namePlaceholderEn")}
                placeholderTextColor={colors.textPlaceholder}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>{t("pullsPerTableLabel")}</Text>
              <TextInput
                style={styles.input}
                value={pullsPerTable}
                onChangeText={setPullsPerTable}
                keyboardType="number-pad"
              />
            </View>

            <View style={styles.switchRow}>
              <View style={styles.switchLabels}>
                <Text style={styles.fieldLabel}>{t("sameForAllTablesLabel")}</Text>
                <Text style={styles.switchDescription}>{t("sameForAllTablesDescription")}</Text>
              </View>
              <Switch
                value={sameForAllTables}
                onValueChange={setSameForAllTables}
                trackColor={{ false: colors.border, true: colors.accent }}
                thumbColor={colors.text}
              />
            </View>

            {instance && (
              <Button
                label={t("deleteConfirm.title")}
                icon="trash-outline"
                variant="danger"
                onPress={handleDelete}
                loading={actions.isDeleting(instance.$id)}
                style={styles.deleteBtn}
              />
            )}
          </>
        )}

        {tab === "options" && (
          <OptionsEditor options={options} onChange={setOptions} onRemove={removeOption} />
        )}

        {tab === "tableRules" && (
          <TableRulesEditor
            rules={tableRules}
            options={options}
            pullsPerTable={pullsPerTableNumber}
            tableNumbers={tableNumbers}
            onChange={setTableRules}
          />
        )}

        {tab === "draw" && instance && (
          <DrawTab
            instance={instance}
            tableNumbers={tableNumbers}
            isSaved={isSaved}
            onShowResults={() =>
              goTo(selfHref, `/(pages)/(user)/lottery-results?gameId=${gameId}`)
            }
          />
        )}
      </ScrollView>

      {!isSaved && (
        <View style={[styles.footer, { paddingBottom: insets.bottom + space[3] }]}>
          {validationError && errorTab ? (
            <Pressable
              accessibilityRole="button"
              style={styles.footerText}
              onPress={() => setTab(errorTab)}
            >
              <Text style={styles.errorText}>
                {String(t(`errors.${validationError.code}`, validationError.meta as any))}
              </Text>
            </Pressable>
          ) : (
            <Text style={[styles.footerText, styles.unsavedText]}>{t("unsavedChanges")}</Text>
          )}
          <Button
            label={t("save")}
            onPress={handleSave}
            disabled={!!validationError}
            loading={actions.saving}
          />
        </View>
      )}
    </View>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      gap: space[4],
      paddingHorizontal: inset.screen,
      paddingVertical: space[2],
    },
    title: {
      ...type.h3,
      color: colors.text,
      flex: 1,
      minWidth: 0,
    },
    scrollContent: {
      gap: inset.list,
      padding: inset.screen,
      paddingTop: inset.card,
      paddingBottom: inset.screenBottom,
    },
    field: {
      gap: 6,
    },
    switchRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: inset.tight,
    },
    switchLabels: {
      flex: 1,
      gap: 2,
    },
    switchDescription: {
      ...type.bodySmall,
      color: colors.textSecondary,
    },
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
    errorText: {
      ...type.bodySmall,
      color: colors.error,
    },
    deleteBtn: {
      marginTop: inset.section,
    },
    footer: {
      flexDirection: "row",
      alignItems: "center",
      gap: space[3],
      paddingHorizontal: inset.screen,
      paddingTop: space[3],
      borderTopWidth: 1,
      borderTopColor: colors.border,
      backgroundColor: colors.surface,
    },
    footerText: {
      flex: 1,
      minWidth: 0,
    },
    unsavedText: {
      ...type.bodySmall,
      color: colors.textSecondary,
    },
  });
}
