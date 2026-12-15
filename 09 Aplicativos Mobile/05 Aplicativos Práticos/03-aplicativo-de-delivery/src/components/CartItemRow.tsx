import { StyleSheet, View } from "react-native";
import { IconButton, Surface, Text } from "react-native-paper";
import { appTheme } from "../theme";
import type { CartItem } from "../types/product";
import { formatCurrencyBRL } from "../utils/currency";

type CartItemRowProps = {
  item: CartItem;
  onIncrement: () => void;
  onDecrement: () => void;
  onRemove: () => void;
};

export function CartItemRow({
  item,
  onIncrement,
  onDecrement,
  onRemove,
}: CartItemRowProps) {
  return (
    <Surface style={styles.container} elevation={1}>
      <View style={styles.details}>
        <Text numberOfLines={1} style={styles.title} variant="titleMedium">
          {item.product.name}
        </Text>
        <Text variant="bodyMedium" style={styles.subtitle}>
          Unitario: {formatCurrencyBRL(item.product.price)}
        </Text>
      </View>

      <View style={styles.actions}>
        <IconButton icon="minus-circle-outline" size={22} onPress={onDecrement} />
        <Text variant="titleSmall">{item.quantity}</Text>
        <IconButton icon="plus-circle-outline" size={22} onPress={onIncrement} />
        <IconButton
          icon="trash-can-outline"
          size={20}
          iconColor={appTheme.colors.error}
          onPress={onRemove}
        />
      </View>
    </Surface>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.md,
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: appTheme.spacing.sm,
    paddingHorizontal: appTheme.spacing.sm,
    paddingVertical: appTheme.spacing.xs,
  },
  details: {
    flex: 1,
    marginRight: appTheme.spacing.sm,
  },
  title: {
    marginBottom: appTheme.spacing.xs,
  },
  subtitle: {
    color: appTheme.colors.onSurfaceVariant,
  },
  actions: {
    alignItems: "center",
    flexDirection: "row",
    gap: 2,
  },
});
