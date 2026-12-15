import { StyleSheet, View } from "react-native";
import { Card, Text } from "react-native-paper";
import { appTheme } from "../theme";
import { formatCurrencyBRL } from "../utils/currency";

type PriceSummaryProps = {
  subtotal: number;
  total: number;
};

export function PriceSummary({ subtotal, total }: PriceSummaryProps) {
  return (
    <Card mode="contained" style={styles.card}>
      <Card.Content style={styles.content}>
        <View style={styles.row}>
          <Text variant="bodyLarge">Subtotal</Text>
          <Text variant="bodyLarge">{formatCurrencyBRL(subtotal)}</Text>
        </View>
        <View style={styles.row}>
          <Text variant="titleMedium" style={styles.totalLabel}>
            Total
          </Text>
          <Text variant="titleMedium" style={styles.totalValue}>
            {formatCurrencyBRL(total)}
          </Text>
        </View>
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: appTheme.colors.surfaceVariant,
    borderRadius: appTheme.radius.md,
  },
  content: {
    gap: appTheme.spacing.sm,
  },
  row: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  totalLabel: {
    fontWeight: "700",
  },
  totalValue: {
    color: appTheme.colors.primary,
    fontWeight: "700",
  },
});
