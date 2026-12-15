import { useMemo } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Surface, Text, TouchableRipple } from 'react-native-paper';
import { getResponsiveDensity, getResponsiveImageHeight, useAppTheme } from '../theme';
import { useDevice } from '../theme/useDevice';
import type { Product } from '../types';
import { formatCurrency } from '../utils/formatCurrency';
import { CustomButton } from './CustomButton';
import { SafeImage } from './SafeImage';
import { SectionCard } from './SectionCard';

type ProductCardProps = {
  product: Product;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  usage?: 'grid';
};

export function ProductCard({ product, onPress, style }: ProductCardProps) {
  const theme = useAppTheme();
  const { width, mode } = useDevice();
  const density = useMemo(() => getResponsiveDensity(theme, width), [theme, width]);
  const imageHeight = useMemo(() => getResponsiveImageHeight(theme, width, 'grid') ?? 130, [theme, width]);
  const actionSize = useMemo(() => (mode === 'compactPhone' ? 'compact' : 'regular'), [mode]);
  const styles = useMemo(() => createStyles(theme, density, imageHeight), [density, imageHeight, theme]);

  return (
    <SectionCard style={[styles.card, style]} compact tone="elevated" elevation={theme.elevation.low}>
      <TouchableRipple onPress={onPress} style={styles.touchArea} borderless={false} rippleColor={theme.colors.elevation.level3}>
        <SafeImage source={product.localImage} uri={product.image} style={styles.image} variant="grid" />

        <View style={styles.content}>
          <Text variant="titleMedium" style={styles.name} numberOfLines={2} ellipsizeMode="tail">
            {product.name}
          </Text>

          <Surface style={styles.priceBlock} elevation={theme.elevation.low}>
            <Text style={styles.priceLabel}>Preco</Text>
            <Text
              style={styles.price}
              numberOfLines={1}
              ellipsizeMode="tail"
              adjustsFontSizeToFit
              minimumFontScale={0.85}
            >
              {formatCurrency(product.price)}
            </Text>
          </Surface>
        </View>
      </TouchableRipple>

      <View style={styles.actions}>
        <CustomButton label="Ver produto" variant="secondary" size={actionSize} onPress={onPress} />
      </View>
    </SectionCard>
  );
}

const createStyles = (
  theme: ReturnType<typeof useAppTheme>,
  density: ReturnType<typeof getResponsiveDensity>,
  imageHeight: number,
) =>
  StyleSheet.create({
    card: {
      flex: 1,
      width: '100%',
      alignSelf: 'stretch',
    },
    touchArea: {
      flexGrow: 1,
      gap: density.sectionCardCompactGap,
      borderRadius: theme.radius.md,
      minWidth: 0,
    },
    image: {
      width: '100%',
      height: imageHeight,
      borderRadius: theme.radius.md,
    },
    content: {
      flexGrow: 1,
      justifyContent: 'space-between',
      gap: density.sectionCardCompactGap,
      minWidth: 0,
    },
    name: {
      color: theme.colors.onSurface,
      fontWeight: theme.typography.subtitle.fontWeight,
      fontSize: density.buttonRegularFontSize,
      lineHeight: Math.max(theme.typography.subtitle.lineHeight - theme.spacing.xxs, density.buttonRegularLineHeight + 1),
      flexShrink: 1,
    },
    priceBlock: {
      gap: theme.spacing.xxs,
      borderRadius: theme.radius.md,
      borderWidth: 1,
      borderColor: theme.colors.outlineVariant,
      backgroundColor: theme.colors.elevation.level2,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: theme.spacing.xs,
      minWidth: 0,
    },
    priceLabel: {
      color: theme.colors.onSurfaceVariant,
      fontSize: theme.typography.sectionLabel.fontSize,
      lineHeight: theme.typography.sectionLabel.lineHeight,
      letterSpacing: theme.typography.sectionLabel.letterSpacing,
      fontWeight: theme.typography.sectionLabel.fontWeight,
      textTransform: 'uppercase',
    },
    price: {
      color: theme.colors.secondary,
      fontSize: density.buttonLargeFontSize,
      fontWeight: '800',
      lineHeight: density.buttonLargeLineHeight,
      minWidth: 0,
      flexShrink: 1,
      includeFontPadding: false,
    },
    actions: {
      justifyContent: 'flex-end',
      paddingTop: theme.spacing.xs,
      borderTopWidth: 1,
      borderTopColor: theme.colors.outlineVariant,
      marginTop: theme.spacing.xs,
    },
  });
