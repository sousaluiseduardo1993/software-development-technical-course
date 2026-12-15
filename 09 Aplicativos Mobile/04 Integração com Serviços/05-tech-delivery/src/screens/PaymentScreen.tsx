import { useCallback, useMemo, useState } from 'react';
import { StyleSheet } from 'react-native';
import { SegmentedButtons, Text } from 'react-native-paper';
import { AppHeader } from '../components/AppHeader';
import { CustomButton } from '../components/CustomButton';
import { EmptyState } from '../components/EmptyState';
import { FormScrollContainer } from '../components/FormScrollContainer';
import { ScreenContainer } from '../components/ScreenContainer';
import { SectionCard } from '../components/SectionCard';
import { useCart } from '../context/CartContext';
import { createOrder, simulatePayment } from '../services/orderService';
import { createScreenContentStyle, getResponsiveDensity, useAppTheme } from '../theme';
import { useDevice } from '../theme/useDevice';
import { useTabBarAwareBottomPadding } from '../theme/useTabBarAwareBottomPadding';
import type { HomeStackScreenProps, PaymentMethod } from '../types';
import { formatCurrency } from '../utils/formatCurrency';
import { LoadingScreen } from './LoadingScreen';

function getPaymentMessage(method: PaymentMethod): string {
  if (method === 'pix') {
    return 'Pagamento instantaneo com confirmacao em poucos segundos.';
  }

  return 'Pagamento no cartao com confirmacao imediata do pedido.';
}

function extractErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    const trimmedMessage = error.message.trim();

    if (trimmedMessage.length > 0) {
      return trimmedMessage;
    }
  }

  return 'Nao foi possivel processar seu pagamento agora. Tente novamente em instantes.';
}

export function PaymentScreen({ route, navigation }: HomeStackScreenProps<'Payment'>) {
  const { items, total, clearCart } = useCart();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pix');
  const [submitting, setSubmitting] = useState(false);

  const theme = useAppTheme();
  const { width } = useDevice();
  const density = useMemo(() => getResponsiveDensity(theme, width), [theme, width]);
  const tabAwareBottomPadding = useTabBarAwareBottomPadding();
  const styles = useMemo(() => createStyles(theme, width, density, tabAwareBottomPadding), [density, tabAwareBottomPadding, theme, width]);
  const { checkoutData } = route.params;

  const segmentedButtons = useMemo(
    () => [
      {
        value: 'pix',
        label: 'Pix',
      },
      {
        value: 'card',
        label: 'Cartao',
      },
    ],
    [],
  );

  const handleConfirmPayment = useCallback(async () => {
    if (submitting) {
      return;
    }

    setSubmitting(true);

    try {
      await simulatePayment(paymentMethod);
      const order = await createOrder(items, total);

      clearCart();
      navigation.reset({
        index: 0,
        routes: [
          {
            name: 'Confirmation',
            params: { orderId: order.orderId },
          },
        ],
      });
    } catch (error) {
      navigation.replace('Error', {
        message: extractErrorMessage(error),
        checkoutData,
      });
    } finally {
      setSubmitting(false);
    }
  }, [checkoutData, clearCart, items, navigation, paymentMethod, submitting, total]);

  if (items.length === 0) {
    return (
      <ScreenContainer>
        <EmptyState
          title="Nenhum item para pagamento"
          description="Seu carrinho esta vazio. Adicione produtos para seguir para o pagamento."
          primaryAction={{ label: 'Explorar produtos', onPress: () => navigation.navigate('List') }}
          secondaryAction={{ label: 'Voltar ao inicio', onPress: () => navigation.navigate('Home'), variant: 'secondary' }}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <FormScrollContainer contentContainerStyle={styles.content}>
        <AppHeader title="Pagamento" subtitle="Escolha como deseja concluir seu pedido." />

        <SectionCard elevation={theme.elevation.medium} style={styles.summaryCard}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Resumo do pedido
          </Text>
          <Text style={styles.infoLabel}>Cliente</Text>
          <Text style={styles.infoValue}>{checkoutData.name}</Text>
          <Text style={styles.infoLabel}>Entrega</Text>
          <Text style={styles.infoValue}>{checkoutData.address}</Text>
          <Text style={styles.infoLabel}>Total</Text>
          <Text variant="headlineSmall" style={styles.totalValue} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85}>
            {formatCurrency(total)}
          </Text>
        </SectionCard>

        <SectionCard elevation={theme.elevation.medium} style={styles.methodCard}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Metodo de pagamento
          </Text>

          <SegmentedButtons
            value={paymentMethod}
            onValueChange={(value) => setPaymentMethod(value as PaymentMethod)}
            buttons={segmentedButtons}
            style={styles.segmentedButtons}
          />

          <Text style={styles.helperText}>{getPaymentMessage(paymentMethod)}</Text>
        </SectionCard>

        <CustomButton label="Pagar e concluir pedido" onPress={handleConfirmPayment} loading={submitting} disabled={submitting} />
      </FormScrollContainer>

      {submitting ? <LoadingScreen message="Confirmando pagamento e finalizando pedido..." overlay /> : null}
    </ScreenContainer>
  );
}

const createStyles = (
  theme: ReturnType<typeof useAppTheme>,
  width: number,
  density: ReturnType<typeof getResponsiveDensity>,
  tabAwareBottomPadding: number,
) =>
  StyleSheet.create({
    content: {
      ...createScreenContentStyle(theme, {
        width,
        bottomPadding: tabAwareBottomPadding,
        gap: density.screenContentGap,
      }),
    },
    summaryCard: {
      gap: density.sectionCardRegularGap,
    },
    methodCard: {
      gap: density.sectionCardRegularGap,
    },
    sectionTitle: {
      color: theme.colors.onSurface,
      fontWeight: '700',
    },
    infoLabel: {
      color: theme.colors.onSurfaceVariant,
      fontSize: theme.typography.sectionLabel.fontSize,
      lineHeight: theme.typography.sectionLabel.lineHeight,
      letterSpacing: theme.typography.sectionLabel.letterSpacing,
      fontWeight: theme.typography.sectionLabel.fontWeight,
      textTransform: 'uppercase',
    },
    infoValue: {
      color: theme.colors.onSurface,
      lineHeight: theme.typography.body.lineHeight,
      fontWeight: '600',
    },
    totalValue: {
      color: theme.colors.secondary,
      fontWeight: '800',
    },
    segmentedButtons: {
      marginTop: theme.spacing.xs,
    },
    helperText: {
      color: theme.colors.onSurfaceVariant,
      lineHeight: theme.typography.body.lineHeight - 1,
      marginTop: theme.spacing.xs,
    },
  });
