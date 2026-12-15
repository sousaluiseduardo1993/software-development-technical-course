import { StyleSheet } from "react-native";
import { Button, Card, Text } from "react-native-paper";
import { appTheme } from "../theme";
import type { Product } from "../types/product";
import { formatCurrencyBRL } from "../utils/currency";

type ProductCardProps = {
  product: Product;
  onAdd: () => void;
  onPress: () => void;
};

export function ProductCard({ product, onAdd, onPress }: ProductCardProps) {
  return (
    <Card mode="elevated" style={styles.card} onPress={onPress}>
      <Card.Cover source={{ uri: product.imageUrl }} style={styles.cover} />
      <Card.Content style={styles.content}>
        <Text variant="titleMedium">{product.name}</Text>
        <Text numberOfLines={2} variant="bodyMedium" style={styles.description}>
          {product.description}
        </Text>
        <Text variant="titleSmall" style={styles.price}>
          {formatCurrencyBRL(product.price)}
        </Text>
      </Card.Content>
      <Card.Actions style={styles.actions}>
        <Button onPress={onPress}>Detalhes</Button>
        <Button mode="contained" onPress={onAdd}>
          Adicionar
        </Button>
      </Card.Actions>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: appTheme.radius.md,
    marginBottom: appTheme.spacing.md,
  },
  cover: {
    borderTopLeftRadius: appTheme.radius.md,
    borderTopRightRadius: appTheme.radius.md,
    height: 180,
  },
  content: {
    gap: appTheme.spacing.sm,
    paddingTop: appTheme.spacing.md,
  },
  description: {
    color: appTheme.colors.onSurfaceVariant,
  },
  price: {
    color: appTheme.colors.primary,
    fontWeight: "700",
  },
  actions: {
    justifyContent: "space-between",
    paddingHorizontal: appTheme.spacing.sm,
    paddingBottom: appTheme.spacing.sm,
  },
});
