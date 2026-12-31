import { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useTheme } from "@/lib/bootstrap/ThemeProvider";
import { space } from "@/lib/theme/spacing";
import { type } from "@/lib/theme/typography";

type Props = {
  label: string;
  count: number;
  total: number;
  showBar: boolean;
};

export function CountBar({ label, count, total, showBar }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const share = total > 0 ? (count / total) * 100 : 0;

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>
          {count}× · {Math.round(share)}%
        </Text>
      </View>
      {showBar && (
        <View style={styles.plot}>
          <View style={[styles.bar, { width: `${share}%` }]} />
        </View>
      )}
    </View>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    container: {
      gap: 4,
      maxWidth: 480,
    },
    row: {
      flexDirection: "row",
      justifyContent: "space-between",
      gap: space[3],
    },
    label: {
      ...type.body,
      color: colors.text,
      flex: 1,
    },
    value: {
      ...type.body,
      color: colors.textSecondary,
    },
    plot: {
      height: 12,
      borderLeftWidth: 1,
      borderLeftColor: colors.textMuted,
    },
    bar: {
      height: "100%",
      borderTopRightRadius: 4,
      borderBottomRightRadius: 4,
      backgroundColor: colors.primary,
    },
  });
}
