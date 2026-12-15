import { useCallback, useMemo, useState } from 'react';
import { FlatList, StyleSheet, View, type ListRenderItem } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Chip, Text } from 'react-native-paper';
import { AppHeader } from '../components/AppHeader';
import { EmptyState } from '../components/EmptyState';
import { LoadingScreen } from './LoadingScreen';
import { SafeImage } from '../components/SafeImage';
import { ScreenContainer } from '../components/ScreenContainer';
import { SectionCard } from '../components/SectionCard';
import { getOrderById } from '../services/orderService';
import { createScreenContentStyle, getResponsiveDensity, getResponsiveImageHeight, shouldStackHorizontalLayout, useAppTheme } from '../theme';
import { useDevice } from '../theme/useDevice';
import { useTabBarAwareBottomPadding } from '../theme/useTabBarAwareBottomPadding';
import type { OrderDetails, OrderItemSnapshot, OrdersStackScreenProps } from '../types';
import { formatCurrency } from '../utils/formatCurrency';

function formatOrderDate(dateString: string): string {
  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return 'Data indisponivel';
  }

  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function getStatusLabel(status: OrderDetails['status']): string {
  if (status === 'pending') {
    return 'Pendente';
  }

  return 'Pago';
}

export function OrderDetailsScreen({ route, navigation }: OrdersStackScreenProps<'OrderDetails'>) {
  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const theme = useAppTheme();
  const { width, mode } = useDevice();
  const density = useMemo(() => getResponsiveDensity(theme, width), [theme, width]);
  const imageHeight = useMemo(() => getResponsiveImageHeight(theme, width, 'cart') ?? 80, [theme, width]);
  const shouldStackRow = useMemo(() => shouldStackHorizontalLayout(theme, width), [theme, width]);
  const rowImageWidth = useMemo(() => Math.max(108, Math.min(160, width * 0.24)), [width]);
  const tabAwareBottomPadding = useTabBarAwareBottomPadding();
  const styles = useMemo(
    () => createStyles(theme, width, mode, density, imageHeight, rowImageWidth, tabAwareBottomPadding, shouldStackRow),
    [density, imageHeight, mode, rowImageWidth, tabAwareBottomPadding, shouldStackRow, theme, width],
  );

  const loadOrder = useCallback(async () => {
    setLoading(true);
    setErrorMessage(null);

    try {
      const response = await getOrderById(route.params.id);
      setOrder(response);
    } catch (error) {
      if (error instanceof Error && error.message.trim().length > 0) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Nao foi possivel carregar os detalhes deste pedido.');
      }
    } finally {
      setLoading(false);
    }
  }, [route.params.id]);

  useFocusEffect(
    useCallback(() => {
      loadOrder();
    }, [loadOrder]),
  );

  const renderItem = useCallback<ListRenderItem<OrderItemSnapshot>>(
    ({ item }) => (
      <SectionCard compact elevation={theme.elevation.low} style={[styles.itemCard, shouldStackRow ? styles.itemCardStacked : null]}>
        <SafeImage
          uri={item.image}
          style={[
            styles.itemImage,
            shouldStackRow ? styles.itemImageStacked : styles.itemImageRow,
            { height: imageHeight },
          ]}
          variant="cart"
        />

        <View style={styles.itemContent}>
          <Text variant="titleMedium" style={styles.itemName} numberOfLines={2} ellipsizeMode="tail">
            {item.name}
          </Text>
          <View style={styles.itemMetaRow}>
            <Text style={styles.itemMetaLabel}>Quantidade</Text>
            <Text style={styles.itemMetaValue}>{item.quantity}</Text>
          </View>
          <View style={styles.itemMetaRow}>
            <Text style={styles.itemMetaLabel}>Preco unitario</Text>
            <Text style={styles.itemMetaValue} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85}>
              {formatCurrency(item.unitPrice)}
            </Text>
          </View>
          <Text style={styles.itemTotal} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85}>
            {formatCurrency(item.quantity * item.unitPrice)}
          </Text>
        </View>
      </SectionCard>
    ),
    [imageHeight, shouldStackRow, styles, theme.elevation.low],
  );

  if (loading && !order) {
    return <LoadingScreen message="Carregando detalhes do pedido..." />;
  }

  if (errorMessage && !order) {
    return (
      <ScreenContainer>
        <EmptyState
          tone="error"
          title="Nao foi possivel abrir pedido"
          description={errorMessage}
          primaryAction={{
            label: 'Tentar novamente',
            onPress: loadOrder,
          }}
          secondaryAction={{
            label: 'Voltar para pedidos',
            onPress: () => navigation.goBack(),
            variant: 'secondary',
          }}
        />
      </ScreenContainer>
    );
  }

  if (!order) {
    return (
      <ScreenContainer>
        <EmptyState
          title="Pedido indisponivel"
          description="Este pedido nao foi encontrado no historico."
          primaryAction={{
            label: 'Voltar para pedidos',
            onPress: () => navigation.goBack(),
          }}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <FlatList
        data={order.items}
        keyExtractor={(item) => `${item.productId}-${item.quantity}-${item.unitPrice}`}
        renderItem={renderItem}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={
          <View style={styles.headerArea}>
            <AppHeader title={`Pedido #${order.id}`} subtitle="Confira status, valores e itens deste pedido." />

            <SectionCard elevation={theme.elevation.medium}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Status</Text>
                <Chip
                  compact
                  selected={order.status === 'paid'}
                  style={[styles.statusChip, order.status === 'paid' ? styles.statusPaid : styles.statusPending]}
                  textStyle={styles.statusText}
                >
                  {getStatusLabel(order.status)}
                </Chip>
              </View>

              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Data</Text>
                <Text style={styles.summaryValue}>{formatOrderDate(order.createdAt)}</Text>
              </View>

              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Itens</Text>
                <Text style={styles.summaryValue}>{order.itemCount}</Text>
              </View>

              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Total</Text>
                <Text style={styles.totalValue} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85}>
                  {formatCurrency(order.total)}
                </Text>
              </View>
            </SectionCard>

            <Text style={styles.itemsTitle} numberOfLines={1} ellipsizeMode="tail">
              Produtos comprados
            </Text>
          </View>
        }
      />
    </ScreenContainer>
  );
}

const createStyles = (
  theme: ReturnType<typeof useAppTheme>,
  width: number,
  mode: ReturnType<typeof useDevice>['mode'],
  density: ReturnType<typeof getResponsiveDensity>,
  imageHeight: number,
  rowImageWidth: number,
  tabAwareBottomPadding: number,
  shouldStackRow: boolean,
) =>
  StyleSheet.create({
    content: {
      ...createScreenContentStyle(theme, {
        width,
        grow: true,
        bottomPadding: tabAwareBottomPadding,
      }),
    },
    headerArea: {
      gap: density.screenContentGap,
      marginBottom: theme.spacing.md,
    },
    summaryRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: theme.spacing.md,
    },
    summaryLabel: {
      color: theme.colors.onSurfaceVariant,
      textTransform: 'uppercase',
      fontSize: theme.typography.sectionLabel.fontSize,
      lineHeight: theme.typography.sectionLabel.lineHeight,
      letterSpacing: theme.typography.sectionLabel.letterSpacing,
      fontWeight: theme.typography.sectionLabel.fontWeight,
    },
    summaryValue: {
      color: theme.colors.onSurface,
      fontWeight: '600',
      flexShrink: 1,
      textAlign: 'right',
    },
    totalValue: {
      color: theme.colors.secondary,
      fontWeight: '800',
      flexShrink: 1,
      textAlign: 'right',
    },
    itemsTitle: {
      color: theme.colors.onSurfaceVariant,
      fontSize: theme.typography.sectionLabel.fontSize,
      lineHeight: theme.typography.sectionLabel.lineHeight,
      letterSpacing: theme.typography.sectionLabel.letterSpacing,
      fontWeight: theme.typography.sectionLabel.fontWeight,
      textTransform: 'uppercase',
    },
    itemImage: {
      flexShrink: 0,
      height: imageHeight,
    },
    itemImageRow: {
      width: rowImageWidth,
    },
    itemImageStacked: {
      width: '100%',
    },
    itemCard: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: theme.spacing.md,
    },
    itemCardStacked: {
      flexDirection: 'column',
      gap: density.sectionCardCompactGap,
    },
    itemContent: {
      flex: 1,
      gap: theme.spacing.xs,
      minWidth: 0,
    },
    itemName: {
      color: theme.colors.onSurface,
      fontWeight: '700',
    },
    itemMetaRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: theme.spacing.sm,
    },
    itemMetaLabel: {
      color: theme.colors.onSurfaceVariant,
      fontSize: theme.typography.sectionLabel.fontSize,
      lineHeight: theme.typography.sectionLabel.lineHeight,
      letterSpacing: theme.typography.sectionLabel.letterSpacing,
      fontWeight: theme.typography.sectionLabel.fontWeight,
      textTransform: 'uppercase',
    },
    itemMetaValue: {
      color: theme.colors.onSurface,
      fontWeight: '600',
      flexShrink: 1,
      textAlign: 'right',
    },
    itemTotal: {
      color: theme.colors.secondary,
      fontWeight: '800',
      marginTop: theme.spacing.xxs,
      maxWidth: shouldStackRow ? '100%' : 220,
      textAlign: 'right',
      alignSelf: shouldStackRow ? 'flex-start' : 'flex-end',
    },
    separator: {
      height: theme.spacing.md,
    },
    statusChip: {
      borderRadius: theme.radius.pill,
    },
    statusPaid: {
      backgroundColor: theme.colors.elevation.level3,
    },
    statusPending: {
      backgroundColor: theme.colors.elevation.level2,
    },
    statusText: {
      fontWeight: '700',
      letterSpacing: 0.2,
      fontSize: mode === 'compactPhone' ? 11 : 12,
    },
  });
