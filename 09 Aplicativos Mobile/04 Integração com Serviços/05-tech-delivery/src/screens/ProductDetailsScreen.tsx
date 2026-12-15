import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Snackbar, Surface, Text } from 'react-native-paper';
import { AppHeader } from '../components/AppHeader';
import { CustomButton } from '../components/CustomButton';
import { EmptyState } from '../components/EmptyState';
import { SafeImage } from '../components/SafeImage';
import { ScreenContainer } from '../components/ScreenContainer';
import { SectionCard } from '../components/SectionCard';
import { useCart } from '../context/CartContext';
import { products } from '../mocks/products';
import { createScreenContentStyle, getResponsiveDensity, useAppTheme } from '../theme';
import { useDevice } from '../theme/useDevice';
import { useTabBarAwareBottomPadding } from '../theme/useTabBarAwareBottomPadding';
import type { HomeStackScreenProps } from '../types';
import { formatCurrency } from '../utils/formatCurrency';
import { normalizeProducts } from '../utils/normalizeProduct';

export function ProductDetailsScreen({ route, navigation }: HomeStackScreenProps<'Details'>) {
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const { addToCart } = useCart();
  const theme = useAppTheme();
  const { width, mode } = useDevice();
  const density = useMemo(() => getResponsiveDensity(theme, width), [theme, width]);
  const tabAwareBottomPadding = useTabBarAwareBottomPadding();
  const detailImageHeight = useMemo(() => Math.min(360, Math.max(220, width * 0.62)), [width]);
  const styles = useMemo(
    () => createStyles(theme, width, mode, density, tabAwareBottomPadding, detailImageHeight),
    [detailImageHeight, density, mode, tabAwareBottomPadding, theme, width],
  );

  const normalizedProducts = useMemo(() => normalizeProducts(products), []);

  const product = useMemo(
    () => normalizedProducts.find((item) => item.id === route.params.id),
    [normalizedProducts, route.params.id],
  );

  if (!product) {
    return (
      <ScreenContainer>
        <EmptyState
          tone="error"
          title="Produto nao encontrado"
          description="Volte para a lista e selecione outro item."
          primaryAction={{ label: 'Voltar para lista', onPress: () => navigation.navigate('List') }}
          secondaryAction={{ label: 'Ir para inicio', onPress: () => navigation.navigate('Home'), variant: 'secondary' }}
        />
      </ScreenContainer>
    );
  }

  const handleAddToCart = () => {
    addToCart(product);
    setSnackbarVisible(true);
  };

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <AppHeader title={product.name} subtitle="Compare os pontos principais antes de finalizar." />

        <SafeImage source={product.localImage} uri={product.image} style={styles.heroImage} variant="detail" />

        <SectionCard style={styles.infoCard} elevation={theme.elevation.medium}>
          <Text variant="headlineSmall" style={styles.name} numberOfLines={2} ellipsizeMode="tail">
            {product.name}
          </Text>
          <Surface style={styles.priceBlock} elevation={theme.elevation.low}>
            <Text style={styles.priceLabel}>Preco</Text>
            <Text variant="headlineMedium" style={styles.price} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
              {formatCurrency(product.price)}
            </Text>
          </Surface>
          <Text style={styles.description}>{product.description}</Text>
        </SectionCard>

        <View style={styles.actions}>
          <CustomButton label="Adicionar ao carrinho" onPress={handleAddToCart} size={mode === 'tablet' ? 'large' : 'regular'} />
          <CustomButton label="Ver mais produtos" variant="secondary" onPress={() => navigation.navigate('List')} />
        </View>
      </ScrollView>

      <Snackbar visible={snackbarVisible} onDismiss={() => setSnackbarVisible(false)} duration={2200}>
        Produto adicionado ao carrinho.
      </Snackbar>
    </ScreenContainer>
  );
}

const createStyles = (
  theme: ReturnType<typeof useAppTheme>,
  width: number,
  mode: ReturnType<typeof useDevice>['mode'],
  density: ReturnType<typeof getResponsiveDensity>,
  tabAwareBottomPadding: number,
  detailImageHeight: number,
) =>
  StyleSheet.create({
    content: {
      ...createScreenContentStyle(theme, {
        width,
        gap: density.screenContentGap,
        bottomPadding: tabAwareBottomPadding,
      }),
    },
    heroImage: {
      width: '100%',
      height: detailImageHeight,
      borderRadius: theme.radius.lg,
    },
    infoCard: {
      borderRadius: theme.radius.lg,
      gap: density.sectionCardRegularGap,
    },
    name: {
      color: theme.colors.onSurface,
      fontWeight: '700',
      lineHeight: mode === 'compactPhone' ? 30 : 34,
      fontSize: mode === 'compactPhone' ? 24 : 28,
    },
    priceBlock: {
      backgroundColor: theme.colors.elevation.level3,
      borderRadius: theme.radius.md,
      borderWidth: 1,
      borderColor: theme.colors.outlineVariant,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      gap: theme.spacing.xs,
    },
    priceLabel: {
      color: theme.colors.onSurfaceVariant,
      textTransform: 'uppercase',
      fontSize: theme.typography.sectionLabel.fontSize,
      lineHeight: theme.typography.sectionLabel.lineHeight,
      letterSpacing: theme.typography.sectionLabel.letterSpacing,
      fontWeight: theme.typography.sectionLabel.fontWeight,
    },
    price: {
      color: theme.colors.secondary,
      fontWeight: '800',
    },
    description: {
      color: theme.colors.onSurfaceVariant,
      fontSize: theme.typography.body.fontSize,
      lineHeight: theme.typography.body.lineHeight + 1,
    },
    actions: {
      gap: theme.spacing.sm,
      marginTop: theme.spacing.xxs,
    },
  });
