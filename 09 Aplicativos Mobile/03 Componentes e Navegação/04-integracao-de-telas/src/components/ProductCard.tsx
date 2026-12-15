import { useMemo } from 'react';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { Button, Card, Text } from 'react-native-paper';
import { useAppTheme } from '../theme';
import type { Product } from '../types';
import { formatCurrency } from '../utils/formatCurrency';
import { SafeImage } from './SafeImage';

type ProductCardProps = {
  product: Product;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
};

export function ProductCard({ product, onPress, style }: ProductCardProps) {
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <Card style={[styles.card, style]} mode="elevated">
      <Pressable onPress={onPress} style={({ pressed }) => [styles.touchArea, pressed ? styles.touchPressed : null]}>
        <SafeImage source={product.localImage} uri={product.image} style={styles.image} variant="card" />

        <Card.Content style={styles.content}>
          <Text variant="titleMedium" style={styles.name} numberOfLines={2}>
            {product.name}
          </Text>
          <Text variant="bodyLarge" style={styles.price}>
            {formatCurrency(product.price)}
          </Text>
        </Card.Content>
      </Pressable>

      <Card.Actions style={styles.actions}>
        <Button mode="contained" onPress={onPress} contentStyle={styles.actionContent}>
          Ver Produto
        </Button>
      </Card.Actions>
    </Card>
  );
}

const createStyles = (theme: ReturnType<typeof useAppTheme>) =>
  StyleSheet.create({
    card: {
      borderRadius: theme.radius.lg,
      overflow: 'hidden',
      backgroundColor: theme.colors.surface,
      height: '100%',
    },
    touchArea: {
      flexGrow: 1,
    },
    touchPressed: {
      opacity: 0.92,
    },
    image: {
      width: '100%',
    },
    content: {
      gap: theme.spacing.sm,
      paddingTop: theme.spacing.md,
      minHeight: 92,
    },
    name: {
      color: theme.colors.onSurface,
      fontWeight: '700',
    },
    price: {
      color: theme.colors.secondary,
      fontWeight: '700',
    },
    actions: {
      justifyContent: 'flex-end',
      paddingHorizontal: theme.spacing.md,
      paddingBottom: theme.spacing.md,
      marginTop: 'auto',
    },
    actionContent: {
      minHeight: theme.components.button.minHeight - theme.spacing.xs,
    },
  });
