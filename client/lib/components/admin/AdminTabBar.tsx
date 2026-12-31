import { Ionicons } from "@expo/vector-icons";
import { ComponentProps, useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useTheme } from "@/lib/bootstrap/ThemeProvider";
import { TabBar } from "@/lib/components/ui/TabBar";
import { inset, space } from "@/lib/theme/spacing";
import { fonts, type } from "@/lib/theme/typography";
import { ui } from "@/lib/theme/ui";

type IconName = ComponentProps<typeof Ionicons>["name"];

export type AdminTab =
  | "results"
  | "rankings"
  | "statistics"
  | "schedule"
  | "message"
  | "games"
  | "tournamentSettings"
  | "import";

type TabGroup = {
  key: "results" | "schedule" | "message" | "setup";
  icon: IconName;
  tabs: { key: AdminTab; icon: IconName }[];
};

const GROUPS: TabGroup[] = [
  {
    key: "results",
    icon: "clipboard-outline",
    tabs: [
      { key: "results", icon: "grid-outline" },
      { key: "rankings", icon: "trophy-outline" },
      { key: "statistics", icon: "stats-chart-outline" },
    ],
  },
  {
    key: "schedule",
    icon: "calendar-outline",
    tabs: [{ key: "schedule", icon: "calendar-outline" }],
  },
  {
    key: "message",
    icon: "megaphone-outline",
    tabs: [{ key: "message", icon: "megaphone-outline" }],
  },
  {
    key: "setup",
    icon: "settings-outline",
    tabs: [
      { key: "games", icon: "game-controller-outline" },
      { key: "tournamentSettings", icon: "options-outline" },
      { key: "import", icon: "cloud-upload-outline" },
    ],
  },
];

export function parseAdminTab(value: string | undefined): AdminTab {
  const tabs = GROUPS.flatMap((group) => group.tabs);
  return tabs.find((tab) => tab.key === value)?.key ?? "results";
}

type Props = {
  active: AdminTab;
  onChange: (tab: AdminTab) => void;
  locked: boolean;
};

export function AdminTabBar({ active, onChange, locked }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const { t } = useTranslation(["adminDashboard"]);
  const isCompact = useWindowDimensions().width < ui.breakpointTablet;
  const activeGroup =
    GROUPS.find((group) => group.tabs.some((tab) => tab.key === active)) ?? GROUPS[0];

  return (
    <View>
      <TabBar
        tabs={GROUPS.map((group) => ({
          key: group.key,
          icon: group.icon,
          label: t(`groups.${group.key}`),
          disabled: locked,
        }))}
        active={activeGroup.key}
        onChange={(key) => {
          const group = GROUPS.find((candidate) => candidate.key === key);
          if (group) {
            onChange(group.tabs[0].key);
          }
        }}
      />

      {activeGroup.tabs.length > 1 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          bounces={false}
          contentContainerStyle={[styles.tabs, isCompact && styles.tabsCompact]}
        >
          {activeGroup.tabs.map((tab) => {
            const selected = tab.key === active;
            const disabled = locked && !selected;
            return (
              <Pressable
                key={tab.key}
                accessibilityRole="tab"
                aria-selected={selected}
                disabled={locked}
                onPress={() => onChange(tab.key)}
                style={[
                  styles.tab,
                  selected && styles.tabSelected,
                  disabled && styles.disabled,
                ]}
              >
                <Ionicons
                  name={tab.icon}
                  size={16}
                  color={selected ? colors.primary : colors.textSecondary}
                />
                <Text style={[styles.tabLabel, selected && styles.labelSelected]}>
                  {t(`tabs.${tab.key}`)}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    labelSelected: { fontFamily: fonts.bodyBold, color: colors.primary },
    tabs: {
      flexDirection: "row",
      gap: space[1],
      paddingHorizontal: inset.screen,
      paddingTop: space[3],
    },
    tabsCompact: { paddingHorizontal: space[3] },
    tab: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      minHeight: 40,
      paddingHorizontal: space[3],
      borderRadius: 20,
    },
    tabSelected: { backgroundColor: colors.surfaceHigh },
    tabLabel: { ...type.bodySmall, color: colors.textSecondary },
    disabled: { opacity: 0.35 },
  });
}
