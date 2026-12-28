import { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useTheme } from "@/lib/bootstrap/ThemeProvider";
import { space } from "@/lib/theme/spacing";
import { type } from "@/lib/theme/typography";
import type { Histogram } from "@/lib/utils/histogram";

const PLOT_HEIGHT = 120;
const LABEL_WIDTH = 64;
const MAX_TICKS = 6;

type Props = {
  histogram: Histogram;
  formatValue: (value: number) => string;
  accessibilityLabel: string;
};

export function HistogramChart({ histogram, formatValue, accessibilityLabel }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const { mode, step, columns } = histogram;
  const isRanges = mode === "ranges";
  const highest = Math.max(...columns.map((column) => column.count));

  const ticks = columns.map((column) => column.start);
  if (isRanges) {
    ticks.push(Number((ticks[ticks.length - 1] + step).toPrecision(12)));
  }
  const tickInterval = Math.ceil(ticks.length / MAX_TICKS);
  const tickPosition = (index: number) =>
    ((isRanges ? index : index + 0.5) / columns.length) * 100;

  return (
    <View role="img" aria-label={accessibilityLabel} style={styles.chart}>
      <View style={styles.plot}>
        {columns.map(({ start, count }) => (
          <View key={start} style={styles.slot}>
            {count > 0 && (
              <>
                <Text style={styles.count}>{count}</Text>
                <View
                  style={[
                    styles.column,
                    isRanges && styles.columnRange,
                    { height: (count / highest) * PLOT_HEIGHT },
                  ]}
                />
              </>
            )}
          </View>
        ))}
      </View>
      <View style={styles.axis}>
        {ticks.map(
          (value, index) =>
            index % tickInterval === 0 && (
              <Text
                key={value}
                numberOfLines={1}
                style={[styles.tick, { left: `${tickPosition(index)}%` }]}
              >
                {formatValue(value)}
              </Text>
            ),
        )}
      </View>
    </View>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    chart: {
      maxWidth: 480,
      paddingHorizontal: space[4],
      paddingTop: space[2],
    },
    plot: {
      flexDirection: "row",
      alignItems: "flex-end",
      height: PLOT_HEIGHT + 20,
      borderBottomWidth: 1,
      borderBottomColor: colors.textMuted,
    },
    slot: {
      flex: 1,
      alignItems: "center",
      justifyContent: "flex-end",
      paddingHorizontal: 1,
    },
    count: {
      ...type.caption,
      color: colors.text,
    },
    column: {
      width: "100%",
      maxWidth: 24,
      borderTopLeftRadius: 4,
      borderTopRightRadius: 4,
      backgroundColor: colors.primary,
    },
    columnRange: {
      maxWidth: "100%",
    },
    axis: {
      height: 22,
      marginTop: 4,
    },
    tick: {
      ...type.caption,
      position: "absolute",
      width: LABEL_WIDTH,
      marginLeft: -LABEL_WIDTH / 2,
      textAlign: "center",
      color: colors.textSecondary,
    },
  });
}
