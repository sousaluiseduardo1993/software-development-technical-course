import { useCallback, useMemo } from 'react';
import { FlatList, StyleSheet, View, type ListRenderItem } from 'react-native';
import { Text } from 'react-native-paper';
import { AppHeader } from '../components/AppHeader';
import { EmptyState } from '../components/EmptyState';
import { ProductCard } from '../components/ProductCard';
import { ScreenContainer } from '../components/ScreenContainer';
import { products } from '../mocks/products';
import { createScreenContentStyle, getResponsiveDensity, useAppTheme } from '../theme';
import { useDevice } from '../theme/useDevice';
import { useTabBarAwareBottomPadding } from '../theme/useTabBarAwareBottomPadding';
import type { HomeStackScreenProps, Product } from '../types';
import { normalizeProducts } from '../utils/normalizeProduct';

export function ProductListScreen({ navigation }: HomeStackScreenProps<'List'>) {
  const theme = useAppTheme();
  const { width, mode } = useDevice();
  const density = useMemo(() => getResponsiveDensity(theme, width), [theme, width]);
  const tabAwareBottomPadding = useTabBarAwareBottomPadding();
  const styles = useMemo(() => createStyles(theme, width, tabAwareBottomPadding), [tabAwareBottomPadding, theme, width]);

  const normalizedProducts = useMemo(() => normalizeProducts(products), []);

  const numColumns = useMemo(() => {
    if (mode === 'tablet') {
      return theme.layout.productGrid.tabletColumns;
    }

    if (mode === 'phone') {
      return theme.layout.productGrid.phoneColumns;
    }

    return theme.layout.productGrid.compactPhoneColumns;
  }, [mode, theme.layout.productGrid.compactPhoneColumns, theme.layout.productGrid.phoneColumns, theme.layout.productGrid.tabletColumns]);

  const cardWidth = useMemo(() => {
    const maxContainerWidth = Math.min(width, density.maxContentWidth);
    const availableWidth = maxContainerWidth - density.screenHorizontalPadding * 2;

    if (numColumns <= 1) {
      return availableWidth;
    }

    const totalGap = theme.layout.productGrid.gap * (numColumns - 1);
    const rawWidth = (availableWidth - totalGap) / numColumns;
    return Math.max(0, Math.floor(rawWidth));
  }, [density.maxContentWidth, density.screenHorizontalPadding, numColumns, theme.layout.productGrid.gap, width]);

  const renderItem = useCallback<ListRenderItem<Product>>(
    ({ item }) => (
      <View style={[styles.cardWrapper, numColumns > 1 ? { width: cardWidth } : styles.cardWrapperSingle]}>
        <ProductCard product={item} onPress={() => navigation.navigate('Details', { id: item.id })} />
      </View>
    ),
    [cardWidth, navigation, numColumns, styles.cardWrapper, styles.cardWrapperSingle],
  );

  const listHeader = useMemo(
    () => (
      <View style={styles.headerArea}>
        <AppHeader
          title="Catalogo Tech"
          subtitle="Escolha seu proximo upgrade com comparacao objetiva de preco e beneficio."
        />
        <Text style={styles.sectionLabel}>{normalizedProducts.length} produtos disponiveis</Text>
      </View>
    ),
    [normalizedProducts.length, styles.headerArea, styles.sectionLabel],
  );

  const listEmpty = useMemo(
    () => (
      <EmptyState
        title="Nenhum produto disponivel"
        description="Nao encontramos itens para exibir agora. Atualize em instantes."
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
        showsVerticalScrollIndicator={false}
      />
    </ScreenContainer>
  );
}

const createStyles = (theme: ReturnType<typeof useAppTheme>, width: number, tabAwareBottomPadding: number) =>
  StyleSheet.create({
    listContent: {
      ...createScreenContentStyle(theme, {
        width,
        grow: true,
        gap: theme.spacing.none,
        bottomPadding: tabAwareBottomPadding,
      }),
    },
    columns: {
      justifyContent: 'flex-start',
      gap: theme.layout.productGrid.gap,
    },
    headerArea: {
      width: '100%',
      gap: theme.spacing.md,
      paddingBottom: theme.spacing.lg,
    },
    sectionLabel: {
      color: theme.colors.onSurfaceVariant,
      fontSize: theme.typography.sectionLabel.fontSize,
      lineHeight: theme.typography.sectionLabel.lineHeight,
      fontWeight: theme.typography.sectionLabel.fontWeight,
      letterSpacing: theme.typography.sectionLabel.letterSpacing,
      textTransform: 'uppercase',
    },
    cardWrapper: {
      marginBottom: theme.spacing.lg,
      alignSelf: 'stretch',
    },
    cardWrapperSingle: {
      width: '100%',
    },
  });
