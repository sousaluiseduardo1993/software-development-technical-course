import { useCallback, useMemo, useState } from 'react';
import { FlatList, StyleSheet, View, type ListRenderItem } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Chip, Text, TouchableRipple } from 'react-native-paper';
import { AppHeader } from '../components/AppHeader';
import { EmptyState } from '../components/EmptyState';
import { LoadingScreen } from './LoadingScreen';
import { ScreenContainer } from '../components/ScreenContainer';
import { SectionCard } from '../components/SectionCard';
import { getOrders } from '../services/orderService';
import { createScreenContentStyle, useAppTheme } from '../theme';
import { useDevice } from '../theme/useDevice';
import { useTabBarAwareBottomPadding } from '../theme/useTabBarAwareBottomPadding';
import type { OrderSummary, OrdersStackScreenProps } from '../types';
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
  }).format(date);
}

function getStatusLabel(status: OrderSummary['status']): string {
  if (status === 'pending') {
    return 'Pendente';
  }

  return 'Pago';
}

export function OrdersScreen({ navigation }: OrdersStackScreenProps<'Orders'>) {
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const theme = useAppTheme();
  const { width, mode } = useDevice();
  const tabAwareBottomPadding = useTabBarAwareBottomPadding();
  const styles = useMemo(() => createStyles(theme, width, mode, tabAwareBottomPadding), [mode, tabAwareBottomPadding, theme, width]);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setErrorMessage(null);

    try {
      const response = await getOrders();
      setOrders(response);
    } catch (error) {
      if (error instanceof Error && error.message.trim().length > 0) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Nao foi possivel carregar seus pedidos agora.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadOrders();
    }, [loadOrders]),
  );

  const renderItem = useCallback<ListRenderItem<OrderSummary>>(
    ({ item }) => (
      <SectionCard style={styles.card} compact tone="elevated" elevation={theme.elevation.low}>
        <TouchableRipple
          onPress={() => navigation.navigate('OrderDetails', { id: item.id })}
          style={styles.cardContent}
          rippleColor={theme.colors.elevation.level3}
        >
          <View style={styles.cardHeader}>
            <Text variant="titleMedium" style={styles.orderTitle} numberOfLines={1} ellipsizeMode="tail">
              Pedido #{item.id}
            </Text>
            <Chip
              compact
              selected={item.status === 'paid'}
              style={[styles.statusChip, item.status === 'paid' ? styles.statusPaid : styles.statusPending]}
              textStyle={styles.statusText}
            >
              {getStatusLabel(item.status)}
            </Chip>
          </View>

          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>Data</Text>
            <Text style={styles.metaValue} numberOfLines={1} ellipsizeMode="tail">
              {formatOrderDate(item.createdAt)}
            </Text>
          </View>

          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>Itens</Text>
            <Text style={styles.metaValue}>{item.itemCount}</Text>
          </View>

          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>Total</Text>
            <Text style={styles.totalValue} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85}>
              {formatCurrency(item.total)}
            </Text>
          </View>
        </TouchableRipple>
      </SectionCard>
    ),
    [navigation, styles, theme.elevation.low],
  );

  if (loading && orders.length === 0) {
    return <LoadingScreen message="Carregando seus pedidos..." />;
  }

  if (errorMessage && orders.length === 0) {
    return (
      <ScreenContainer>
        <EmptyState
          tone="error"
          title="Falha ao carregar pedidos"
          description={errorMessage}
          primaryAction={{
            label: 'Tentar novamente',
            onPress: loadOrders,
          }}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={<AppHeader title="Seus pedidos" subtitle="Acompanhe status, valores e detalhes das compras." />}
        ListEmptyComponent={
          <EmptyState
            title="Nenhum pedido encontrado"
            description="Conclua uma compra para visualizar seu historico de pedidos."
            primaryAction={{
              label: 'Atualizar lista',
              onPress: loadOrders,
            }}
          />
        }
      />
    </ScreenContainer>
  );
}

const createStyles = (
  theme: ReturnType<typeof useAppTheme>,
  width: number,
  mode: ReturnType<typeof useDevice>['mode'],
  tabAwareBottomPadding: number,
) =>
  StyleSheet.create({
    content: {
      ...createScreenContentStyle(theme, {
        width,
        gap: theme.spacing.sm,
        grow: true,
        bottomPadding: tabAwareBottomPadding,
      }),
    },
    card: {
      marginBottom: theme.spacing.md,
    },
    cardContent: {
      gap: theme.spacing.md,
      borderRadius: theme.radius.md,
    },
    cardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: theme.spacing.sm,
    },
    orderTitle: {
      color: theme.colors.onSurface,
      fontWeight: '700',
      flex: 1,
    },
    metaRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: theme.spacing.xs,
    },
    metaLabel: {
      color: theme.colors.onSurfaceVariant,
      textTransform: 'uppercase',
      fontSize: theme.typography.sectionLabel.fontSize,
      lineHeight: theme.typography.sectionLabel.lineHeight,
      letterSpacing: theme.typography.sectionLabel.letterSpacing,
      fontWeight: theme.typography.sectionLabel.fontWeight,
    },
    metaValue: {
      color: theme.colors.onSurface,
      fontWeight: '700',
      flexShrink: 1,
      textAlign: 'right',
    },
    totalValue: {
      color: theme.colors.secondary,
      fontWeight: '800',
      fontSize: mode === 'compactPhone' ? 15 : 16,
      flexShrink: 1,
      textAlign: 'right',
    },
    statusChip: {
      borderRadius: theme.radius.pill,
      borderWidth: 1,
      borderColor: theme.colors.outlineVariant,
    },
    statusPaid: {
      backgroundColor: theme.colors.elevation.level4,
    },
    statusPending: {
      backgroundColor: theme.colors.elevation.level2,
    },
    statusText: {
      fontWeight: theme.typography.pillLabel.fontWeight,
      letterSpacing: theme.typography.pillLabel.letterSpacing,
      fontSize: theme.typography.pillLabel.fontSize,
      lineHeight: theme.typography.pillLabel.lineHeight,
    },
  });
