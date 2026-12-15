import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Snackbar, Text } from 'react-native-paper';
import { AppHeader } from '../components/AppHeader';
import { CustomButton } from '../components/CustomButton';
import { EmptyState } from '../components/EmptyState';
import { SafeImage } from '../components/SafeImage';
import { ScreenContainer } from '../components/ScreenContainer';
import { SectionCard } from '../components/SectionCard';
import { useCart } from '../context/CartContext';
import { products } from '../mocks/products';
import { useAppTheme } from '../theme';
import type { RootScreenProps } from '../types';
import { formatCurrency } from '../utils/formatCurrency';
import { normalizeProducts } from '../utils/normalizeProduct';

export function ProductDetailsScreen({ route, navigation }: RootScreenProps<'Details'>) {
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const { addToCart, itemCount } = useCart();
  const theme = useAppTheme();
  const { width } = useWindowDimensions();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const normalizedProducts = useMemo(() => normalizeProducts(products), []);
  const heroHeight = useMemo(() => {
    const viewportPadding = theme.layout.screen.horizontalPadding * 2;
    const availableWidth = Math.max(0, width - viewportPadding);
    const preferredHeight = Math.round(availableWidth * 0.66);

    return Math.max(theme.components.image.heroMinHeight, Math.min(theme.components.image.heroMaxHeight, preferredHeight));
  }, [
    theme.components.image.heroMaxHeight,
    theme.components.image.heroMinHeight,
    theme.layout.screen.horizontalPadding,
    width,
  ]);
  const heroImageHeightStyle = useMemo(() => ({ height: heroHeight }), [heroHeight]);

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
      <ScrollView contentContainerStyle={styles.content}>
        <AppHeader
          title={product.name}
          subtitle="Detalhes completos do produto"
          rightAction={{
            label: itemCount > 0 ? `Carrinho (${itemCount})` : 'Carrinho',
            onPress: () => navigation.navigate('Cart'),
          }}
        />

        <SafeImage source={product.localImage} uri={product.image} style={[styles.heroImage, heroImageHeightStyle]} variant="hero" />

        <SectionCard style={styles.infoCard} elevation={2}>
          <Text variant="headlineSmall" style={styles.name}>
            {product.name}
          </Text>
          <Text variant="headlineMedium" style={styles.price}>
            {formatCurrency(product.price)}
          </Text>
          <Text style={styles.description}>{product.description}</Text>
        </SectionCard>

        <View style={styles.actions}>
          <CustomButton label="Adicionar ao carrinho" onPress={handleAddToCart} />
          <CustomButton label="Ir para carrinho" variant="secondary" onPress={() => navigation.navigate('Cart')} />
        </View>
      </ScrollView>

      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
        duration={2200}
        action={{
          label: 'Ver carrinho',
          onPress: () => navigation.navigate('Cart'),
        }}
      >
        Produto adicionado ao carrinho.
      </Snackbar>
    </ScreenContainer>
  );
}

const createStyles = (theme: ReturnType<typeof useAppTheme>) =>
  StyleSheet.create({
    content: {
      paddingHorizontal: theme.layout.screen.horizontalPadding,
      paddingTop: theme.layout.screen.verticalPadding,
      gap: theme.spacing.lg,
      paddingBottom: theme.spacing.xl + theme.spacing.xs,
    },
    heroImage: {
      width: '100%',
      borderRadius: theme.radius.lg,
    },
    infoCard: {
      borderRadius: theme.radius.lg,
    },
    name: {
      color: theme.colors.onSurface,
      fontWeight: '700',
    },
    price: {
      color: theme.colors.secondary,
      fontWeight: '800',
    },
    description: {
      color: theme.colors.onSurfaceVariant,
      fontSize: theme.typography.body.fontSize,
      lineHeight: 24,
    },
    actions: {
      gap: theme.spacing.sm + theme.spacing.xxs,
    },
  });
