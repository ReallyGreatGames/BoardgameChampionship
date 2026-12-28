import { useState } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { CountBar } from "@/lib/components/statistics/CountBar";
import { Button } from "@/lib/components/ui/Button";
import { space } from "@/lib/theme/spacing";

const COLLAPSE_ABOVE = 8;

type Props = {
  counts: { value: string; count: number }[];
  total: number;
  labelOf: (value: string) => string;
  hasChart: boolean;
};

export function CountList({ counts, total, labelOf, hasChart }: Props) {
  const { t } = useTranslation(["resultQuestions"]);
  const [expanded, setExpanded] = useState(false);
  const isLong = counts.length > COLLAPSE_ABOVE;
  const collapsedRows = hasChart ? 0 : COLLAPSE_ABOVE;
  const rows = isLong && !expanded ? counts.slice(0, collapsedRows) : counts;

  return (
    <View style={styles.list}>
      {rows.map(({ value, count }) => (
        <CountBar
          key={value}
          label={labelOf(value)}
          count={count}
          total={total}
          showBar={!hasChart}
        />
      ))}
      {isLong && (
        <Button
          label={expanded ? t("showLess") : t("showAll", { count: counts.length })}
          icon={expanded ? "chevron-up" : "chevron-down"}
          variant="secondary"
          onPress={() => setExpanded(!expanded)}
          style={styles.toggle}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: space[2] },
  toggle: { alignSelf: "flex-start" },
});
