import { Ionicons } from "@expo/vector-icons";
import { ComponentProps, useMemo } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useTheme } from "@/lib/bootstrap/ThemeProvider";
import { inset, space } from "@/lib/theme/spacing";
import { fonts, type } from "@/lib/theme/typography";
import { ui } from "@/lib/theme/ui";

export type TabItem<T extends string> = {
  key: T;
  label: string;
  icon: ComponentProps<typeof Ionicons>["name"];
  disabled?: boolean;
  hasError?: boolean;
};

type Props<T extends string> = {
  tabs: TabItem<T>[];
  active: T;
  onChange: (key: T) => void;
};

export function TabBar<T extends string>({ tabs, active, onChange }: Props<T>) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const isCompact = useWindowDimensions().width < ui.breakpointTablet;

  return (
    <View style={[styles.bar, isCompact && styles.barCompact]} accessibilityRole="tablist">
      {tabs.map((tab) => {
        const selected = tab.key === active;
        return (
          <Pressable
            key={tab.key}
            accessibilityRole="tab"
            aria-selected={selected}
            disabled={tab.disabled}
            onPress={() => onChange(tab.key)}
            style={[
              styles.tab,
              isCompact && styles.tabCompact,
              selected && styles.tabSelected,
              tab.disabled && !selected && styles.disabled,
            ]}
          >
            <View>
              <Ionicons
                name={tab.icon}
                size={20}
                color={selected ? colors.primary : colors.textSecondary}
              />
              {tab.hasError && <View style={styles.errorDot} />}
            </View>
            <Text
              numberOfLines={1}
              style={[
                styles.label,
                isCompact && styles.labelCompact,
                selected && styles.labelSelected,
              ]}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    bar: {
      flexDirection: "row",
      gap: space[2],
      paddingHorizontal: inset.screen,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    barCompact: {
      gap: 0,
      paddingHorizontal: space[1],
    },
    tab: {
      flexDirection: "row",
      alignItems: "center",
      gap: space[2],
      minHeight: 48,
      paddingHorizontal: space[4],
      borderBottomWidth: 3,
      borderBottomColor: "transparent",
    },
    tabCompact: {
      flex: 1,
      flexDirection: "column",
      justifyContent: "center",
      gap: 2,
      minHeight: 56,
      paddingHorizontal: 2,
    },
    tabSelected: { borderBottomColor: colors.primary },
    label: { ...type.body, color: colors.textSecondary },
    labelCompact: { ...type.caption },
    labelSelected: { fontFamily: fonts.bodyBold, color: colors.primary },
    errorDot: {
      position: "absolute",
      top: -2,
      right: -5,
      width: 9,
      height: 9,
      borderRadius: 5,
      backgroundColor: colors.error,
    },
    disabled: { opacity: 0.35 },
  });
}
