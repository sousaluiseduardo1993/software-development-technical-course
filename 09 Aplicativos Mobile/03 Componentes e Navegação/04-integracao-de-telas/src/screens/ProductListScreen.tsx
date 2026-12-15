import { useCallback, useMemo } from 'react';
import { FlatList, StyleSheet, View, useWindowDimensions, type ListRenderItem } from 'react-native';
import { Text } from 'react-native-paper';
import { AppHeader } from '../components/AppHeader';
import { EmptyState } from '../components/EmptyState';
import { ProductCard } from '../components/ProductCard';
import { ScreenContainer } from '../components/ScreenContainer';
import { useCart } from '../context/CartContext';
import { products } from '../mocks/products';
import { useAppTheme } from '../theme';
import type { Product, RootScreenProps } from '../types';
import { normalizeProducts } from '../utils/normalizeProduct';

export function ProductListScreen({ navigation }: RootScreenProps<'List'>) {
  const { itemCount } = useCart();
  const theme = useAppTheme();
  const { width } = useWindowDimensions();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const normalizedProducts = useMemo(() => normalizeProducts(products), []);
  const numColumns = useMemo(() => {
    if (width >= theme.layout.breakpoints.tablet) {
      return 3;
    }

    if (width >= theme.layout.breakpoints.medium) {
      return 2;
    }

    return 1;
  }, [theme.layout.breakpoints.medium, theme.layout.breakpoints.tablet, width]);
  const gridItemWidth = useMemo(() => {
    const horizontalPadding = theme.layout.screen.horizontalPadding * 2;
    const gap = theme.layout.productGrid.gap * (numColumns - 1);
    return Math.floor((width - horizontalPadding - gap) / numColumns);
  }, [numColumns, theme.layout.productGrid.gap, theme.layout.screen.horizontalPadding, width]);
  const cardWidthStyle = useMemo(() => ({ width: gridItemWidth }), [gridItemWidth]);

  const renderItem = useCallback<ListRenderItem<Product>>(
    ({ item }) => (
      <View style={[styles.cardWrapper, cardWidthStyle]}>
        <ProductCard product={item} onPress={() => navigation.navigate('Details', { id: item.id })} />
      </View>
    ),
    [cardWidthStyle, navigation, styles.cardWrapper],
  );

  const listHeader = useMemo(
    () => (
      <View style={styles.headerArea}>
        <AppHeader
          title="Catalogo Tech"
          subtitle="Escolha seu proximo upgrade com imagens reais e detalhes completos."
          rightAction={{
            label: itemCount > 0 ? `Carrinho (${itemCount})` : 'Carrinho',
            onPress: () => navigation.navigate('Cart'),
          }}
        />
        <Text style={styles.sectionLabel}>Produtos em destaque</Text>
      </View>
    ),
    [itemCount, navigation, styles.headerArea, styles.sectionLabel],
  );

  const listEmpty = useMemo(
    () => (
      <EmptyState
        title="Nenhum produto disponivel"
        description="Nao encontramos itens para exibir no catalogo agora."
        primaryAction={{
          label: 'Voltar ao inicio',
          onPress: () => navigation.navigate('Home'),
        }}
      />
    ),
    [navigation],
  );

  return (
    <ScreenContainer>
      <FlatList
        key={`products-grid-${numColumns}`}
        data={normalizedProducts}
        keyExtractor={(item) => item.id}
        numColumns={numColumns}
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={numColumns > 1 ? styles.columns : undefined}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={listEmpty}
        renderItem={renderItem}
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        windowSize={5}
        removeClippedSubviews
      />
    </ScreenContainer>
  );
}

const createStyles = (theme: ReturnType<typeof useAppTheme>) =>
  StyleSheet.create({
    listContent: {
      paddingHorizontal: theme.layout.screen.horizontalPadding,
      paddingTop: theme.spacing.sm,
      paddingBottom: theme.spacing.xl,
      flexGrow: 1,
    },
    columns: {
      justifyContent: 'space-between',
    },
    headerArea: {
      gap: theme.spacing.md,
      paddingBottom: theme.spacing.xs,
    },
    sectionLabel: {
      color: theme.colors.onSurfaceVariant,
      fontSize: theme.typography.sectionLabel.fontSize,
      lineHeight: theme.typography.sectionLabel.lineHeight,
      fontWeight: theme.typography.sectionLabel.fontWeight,
      letterSpacing: theme.typography.sectionLabel.letterSpacing,
    },
    cardWrapper: {
      marginBottom: theme.layout.productGrid.gap,
    },
  });
