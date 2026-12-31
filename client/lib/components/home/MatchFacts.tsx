import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, Text, View } from "react-native";
import { useTheme } from "@/lib/bootstrap/ThemeProvider";
import { space } from "@/lib/theme/spacing";
import { type } from "@/lib/theme/typography";

type Props = {
  tableNumber: number | null;
  round: number;
};

export function MatchFacts({ tableNumber, round }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const { t } = useTranslation(["home"]);

  return (
    <View style={styles.row}>
      <Text style={tableNumber !== null ? styles.table : styles.noTable}>
        {tableNumber !== null ? t("tableTitle", { table: tableNumber }) : t("tableToBeAnnounced")}
      </Text>
      <Text style={styles.round}>{t("round", { round })}</Text>
    </View>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    row: { flexDirection: "row", alignItems: "baseline", flexWrap: "wrap", columnGap: space[3] },
    table: { ...type.bigNumber, color: colors.primary },
    noTable: { ...type.h3, color: colors.text },
    round: { ...type.body, color: colors.textSecondary },
  });
}
