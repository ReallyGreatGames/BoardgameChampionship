import {
  AdminTab,
  AdminTabBar,
  parseAdminTab,
} from "@/lib/components/admin/AdminTabBar";
import { FeatureFlags } from "@/lib/components/admin/FeatureFlags";
import { GamesTab } from "@/lib/components/admin/GamesTab";
import {
  ImportActivityProvider,
  useImportActivity,
} from "@/lib/components/admin/ImportActivityContext";
import { ImportTab } from "@/lib/components/admin/ImportTab";
import { MessageTab } from "@/lib/components/admin/MessageTab";
import { RankingsTab } from "@/lib/components/admin/RankingsTab";
import { StatisticsTab } from "@/lib/components/admin/StatisticsTab";
import { ResultsAdminTab } from "@/lib/components/results/ResultsAdminTab";
import { ScheduleList } from "@/lib/components/schedule/Schedule";
import { goBackTo } from "@/lib/utils/navigation";
import { router, useLocalSearchParams } from "expo-router";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useTheme } from "../../../../lib/bootstrap/ThemeProvider";
import { TournamentSettings } from "@/lib/components/admin/TournamentSettings";
import { inset } from "../../../../lib/theme/spacing";

export default function AdminDashboard() {
  return (
    <ImportActivityProvider>
      <AdminDashboardContent />
    </ImportActivityProvider>
  );
}

function AdminDashboardContent() {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const { t } = useTranslation(["adminDashboard", "components"]);
  const { tab, gameId, from } = useLocalSearchParams<{
    tab?: string;
    gameId?: string;
    from?: string;
  }>();
  const activeTab = parseAdminTab(tab);
  const { busy } = useImportActivity();

  const showTab = (key: AdminTab) =>
    router.setParams({ tab: key, gameId: undefined, from: undefined });

  const openGameSettings = (id: string, origin?: AdminTab) =>
    router.setParams({ tab: "games", gameId: id, from: origin });

  const leaveGameSettings = () => {
    if (from?.startsWith("/")) {
      goBackTo(from);
      return;
    }
    router.setParams({
      tab: from ?? "games",
      gameId: from === "statistics" ? gameId : undefined,
      from: undefined,
    });
  };

  return (
    <View style={styles.container}>
      <AdminTabBar active={activeTab} onChange={showTab} locked={busy} />

      <View style={styles.content}>
        {activeTab === "results" && <ResultsAdminTab />}
        {activeTab === "rankings" && <RankingsTab />}
        {activeTab === "statistics" && (
          <StatisticsTab
            initialGameId={gameId}
            onEditQuestions={(id) => openGameSettings(id, "statistics")}
          />
        )}
        {activeTab === "schedule" && (
          <ScheduleList onGameSettings={(id) => openGameSettings(id, "schedule")} />
        )}
        {activeTab === "games" && (
          <GamesTab
            gameId={gameId}
            from={from}
            onSelect={(id) => openGameSettings(id)}
            onBack={leaveGameSettings}
          />
        )}
        {activeTab === "message" && <MessageTab />}
        {activeTab === "tournamentSettings" && (
          <ScrollView
            contentContainerStyle={styles.settingsScroll}
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.sectionHeading}>
              {t("components:tournamentSettings.heading")}
            </Text>
            <TournamentSettings />

            <View style={styles.sectionDivider} />

            <Text style={styles.sectionHeading}>
              {t("components:tournamentSettings.featureFlagsHeading")}
            </Text>
            <FeatureFlags />
          </ScrollView>
        )}
        {activeTab === "import" && <ImportTab />}
      </View>
    </View>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    content: {
      flex: 1,
      paddingHorizontal: inset.screen,
      paddingTop: inset.group,
      paddingBottom: inset.screenBottom,
    },
    settingsScroll: {
      paddingBottom: inset.screenBottom,
    },
    sectionHeading: {
      fontSize: 13,
      fontWeight: "600",
      textTransform: "uppercase",
      letterSpacing: 0.5,
      color: colors.accent,
      marginBottom: inset.tight,
    },
    sectionDivider: {
      height: 1,
      backgroundColor: colors.border,
      marginVertical: inset.group,
    },
  });
}
