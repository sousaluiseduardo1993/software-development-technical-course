import { useCallback, useMemo, useState } from 'react';
import { FlatList, StyleSheet, View, type ListRenderItem } from 'react-native';
import { Dialog, Divider, Portal, Snackbar, Surface, Text } from 'react-native-paper';
import { AppHeader } from '../components/AppHeader';
import { CustomButton } from '../components/CustomButton';
import { EmptyState } from '../components/EmptyState';
import { QuantityStepper } from '../components/QuantityStepper';
import { SafeImage } from '../components/SafeImage';
import { ScreenContainer } from '../components/ScreenContainer';
import { SectionCard } from '../components/SectionCard';
import { useCart } from '../context/CartContext';
import { createScreenContentStyle, getResponsiveDensity, getResponsiveImageHeight, shouldStackHorizontalLayout, useAppTheme } from '../theme';
import { useDevice } from '../theme/useDevice';
import { useTabBarAwareBottomPadding } from '../theme/useTabBarAwareBottomPadding';
import type { CartItem, HomeStackScreenProps } from '../types';
import { formatCurrency } from '../utils/formatCurrency';
import { normalizeProduct } from '../utils/normalizeProduct';

type PendingAction =
  | { type: 'clear' }
  | { type: 'remove'; productId: string; productName: string }
  | null;

export function CartScreen({ navigation }: HomeStackScreenProps<'Cart'>) {
  const { items, subtotal, total, addToCart, decreaseQuantity, removeFromCart, clearCart } = useCart();
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);

  const theme = useAppTheme();
  const { width } = useDevice();
  const tabAwareBottomPadding = useTabBarAwareBottomPadding();
  const styles = useMemo(() => createScreenStyles(theme, width, tabAwareBottomPadding), [tabAwareBottomPadding, theme, width]);

  const normalizedItems = useMemo(
    () =>
      items.map((item) => ({
        ...item,
        product: normalizeProduct(item.product),
        quantity: item.quantity > 0 ? item.quantity : 1,
      })),
    [items],
  );

  const showFeedback = useCallback((message: string) => {
    setSnackbarMessage(message);
    setSnackbarVisible(true);
  }, []);

  const handleClearCart = useCallback(() => {
    setPendingAction({ type: 'clear' });
    setConfirmVisible(true);
  }, []);

  const handleIncrease = useCallback(
    (item: CartItem) => {
      addToCart(item.product);
      showFeedback('Quantidade atualizada.');
    },
    [addToCart, showFeedback],
  );

  const handleDecrease = useCallback(
    (item: CartItem) => {
      if (item.quantity <= 1) {
        return;
      }

      decreaseQuantity(item.product.id);
      showFeedback('Quantidade atualizada.');
    },
    [decreaseQuantity, showFeedback],
  );

  const handleRemove = useCallback((item: CartItem) => {
    setPendingAction({
      type: 'remove',
      productId: item.product.id,
      productName: item.product.name,
    });
    setConfirmVisible(true);
  }, []);

  const handleCancelAction = useCallback(() => {
    setConfirmVisible(false);
    setPendingAction(null);
  }, []);

  const handleConfirmAction = useCallback(() => {
    if (!pendingAction) {
      return;
    }

    if (pendingAction.type === 'clear') {
      clearCart();
      showFeedback('Itens removidos com sucesso.');
    } else {
      removeFromCart(pendingAction.productId);
      showFeedback('Item removido da selecao.');
    }

    setConfirmVisible(false);
    setPendingAction(null);
  }, [clearCart, pendingAction, removeFromCart, showFeedback]);

  const confirmTitle = useMemo(() => {
    if (pendingAction?.type === 'remove') {
      return 'Remover item';
    }

    return 'Limpar itens';
  }, [pendingAction]);

  const confirmDescription = useMemo(() => {
    if (pendingAction?.type === 'remove') {
      return `Deseja remover ${pendingAction.productName} dos itens selecionados?`;
    }

    return 'Deseja remover todos os itens selecionados?';
  }, [pendingAction]);

  const confirmLabel = useMemo(() => (pendingAction?.type === 'remove' ? 'Remover' : 'Limpar'), [pendingAction]);

  const renderItem = useCallback<ListRenderItem<CartItem>>(
    ({ item }) => (
      <CartRow
        item={item}
        onIncrease={() => handleIncrease(item)}
        onDecrease={() => handleDecrease(item)}
        onRemove={() => handleRemove(item)}
      />
    ),
    [handleDecrease, handleIncrease, handleRemove],
  );

  const listHeader = useMemo(
    () => (
      <AppHeader
        title="Itens selecionados"
        subtitle="Revise quantidades e valores antes de concluir a compra."
        rightAction={{
          label: 'Limpar',
          onPress: handleClearCart,
          disabled: normalizedItems.length === 0,
        }}
      />
    ),
    [handleClearCart, normalizedItems.length],
  );

  const listFooter = useMemo(
    () => (
      <SectionCard style={styles.summary} elevation={theme.elevation.medium}>
        <Text variant="titleMedium" style={styles.summaryTitle}>
          Resumo do pedido
        </Text>

        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Subtotal</Text>
          <Text style={styles.summaryValue}>{formatCurrency(subtotal)}</Text>
        </View>

        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Frete</Text>
          <Text style={styles.summaryValue}>Gratis</Text>
        </View>

        <Divider style={styles.divider} />

        <Surface style={styles.totalBlock} elevation={theme.elevation.low}>
          <View style={styles.summaryRow}>
            <Text variant="titleMedium" style={styles.totalLabel}>
              Total
            </Text>
            <Text variant="titleMedium" style={styles.totalValue} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85}>
              {formatCurrency(total)}
            </Text>
          </View>
        </Surface>

        <CustomButton label="Finalizar compra" onPress={() => navigation.navigate('Checkout')} />
        <CustomButton label="Continuar comprando" variant="secondary" onPress={() => navigation.navigate('List')} />
      </SectionCard>
    ),
    [navigation, styles, subtotal, theme.elevation.medium, total],
  );

  if (normalizedItems.length === 0) {
    return (
      <ScreenContainer>
        <EmptyState
          title="Nenhum item selecionado"
          description="Adicione produtos ao carrinho para iniciar seu pedido."
          primaryAction={{ label: 'Explorar produtos', onPress: () => navigation.navigate('List') }}
          secondaryAction={{ label: 'Ir para inicio', onPress: () => navigation.navigate('Home'), variant: 'secondary' }}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <FlatList
        data={normalizedItems}
        keyExtractor={(item) => item.product.id}
        renderItem={renderItem}
        ListHeaderComponent={listHeader}
        ListFooterComponent={listFooter}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      />

      <Snackbar visible={snackbarVisible} onDismiss={() => setSnackbarVisible(false)} duration={2000}>
        {snackbarMessage}
      </Snackbar>

      <Portal>
        <Dialog visible={confirmVisible} onDismiss={handleCancelAction}>
          <Dialog.Title>{confirmTitle}</Dialog.Title>
          <Dialog.Content>
            <Text>{confirmDescription}</Text>
          </Dialog.Content>
          <Dialog.Actions style={styles.dialogActions}>
            <CustomButton label="Cancelar" onPress={handleCancelAction} variant="text" size="compact" />
            <CustomButton label={confirmLabel} onPress={handleConfirmAction} variant="text" size="compact" />
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </ScreenContainer>
  );
}

type CartRowProps = {
  item: CartItem;
  onIncrease: () => void;
  onDecrease: () => void;
  onRemove: () => void;
};

function CartRow({ item, onIncrease, onDecrease, onRemove }: CartRowProps) {
  const theme = useAppTheme();
  const { width } = useDevice();
  const density = useMemo(() => getResponsiveDensity(theme, width), [theme, width]);
  const imageHeight = useMemo(() => getResponsiveImageHeight(theme, width, 'cart') ?? 80, [theme, width]);
  const shouldStackRow = useMemo(() => shouldStackHorizontalLayout(theme, width), [theme, width]);
  const rowImageWidth = useMemo(() => Math.max(108, Math.min(160, width * 0.24)), [width]);
  const styles = useMemo(
    () => createRowStyles(theme, density, imageHeight, rowImageWidth, shouldStackRow),
    [density, imageHeight, rowImageWidth, shouldStackRow, theme],
  );
  const canDecrease = item.quantity > 1;

  return (
    <SectionCard style={[styles.itemCard, shouldStackRow ? styles.itemCardStacked : null]} compact elevation={theme.elevation.low}>
      <SafeImage
        source={item.product.localImage}
        uri={item.product.image}
        style={[
          styles.itemImage,
          shouldStackRow ? styles.itemImageStacked : styles.itemImageRow,
          { height: imageHeight },
        ]}
        variant="cart"
      />

      <View style={styles.itemInfo}>
        <Text variant="titleMedium" style={styles.itemName} numberOfLines={2} ellipsizeMode="tail">
          {item.product.name}
        </Text>

        <View style={styles.priceRow}>
          <Text style={styles.priceLabel}>Preco unitario</Text>
          <Text style={styles.itemPrice} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85}>
            {formatCurrency(item.product.price)}
          </Text>
        </View>

        <View style={[styles.controlsRow, shouldStackRow ? styles.controlsColumn : null]}>
          <QuantityStepper
            value={item.quantity}
            onIncrease={onIncrease}
            onDecrease={onDecrease}
            canDecrease={canDecrease}
          />
          <View style={[styles.subtotalBlock, shouldStackRow ? styles.subtotalBlockStacked : null]}>
            <Text style={styles.subtotalLabel}>Subtotal</Text>
            <Text style={styles.subtotalValue} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85}>
              {formatCurrency(item.product.price * item.quantity)}
            </Text>
          </View>
        </View>

        <CustomButton label="Remover" variant="text" size="compact" onPress={onRemove} style={styles.removeButton} />
      </View>
    </SectionCard>
  );
}

const createScreenStyles = (theme: ReturnType<typeof useAppTheme>, width: number, tabAwareBottomPadding: number) =>
  StyleSheet.create({
    content: {
      ...createScreenContentStyle(theme, {
        width,
        bottomPadding: tabAwareBottomPadding,
        gap: theme.spacing.sm,
      }),
    },
    summary: {
      marginTop: theme.spacing.sm,
      gap: theme.spacing.md,
    },
    summaryTitle: {
      color: theme.colors.onSurface,
      fontWeight: '700',
    },
    summaryRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: theme.spacing.xs,
    },
    summaryLabel: {
      color: theme.colors.onSurfaceVariant,
    },
    summaryValue: {
      color: theme.colors.onSurface,
      fontWeight: '700',
      flexShrink: 1,
      textAlign: 'right',
    },
    divider: {
      backgroundColor: theme.colors.outline,
    },
    totalBlock: {
      backgroundColor: theme.colors.elevation.level3,
      borderRadius: theme.radius.md,
      borderWidth: 1,
      borderColor: theme.colors.outlineVariant,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
    },
    totalLabel: {
      color: theme.colors.onSurface,
      fontWeight: '700',
    },
    totalValue: {
      color: theme.colors.secondary,
      fontWeight: '800',
      flexShrink: 1,
      textAlign: 'right',
    },
    dialogActions: {
      gap: theme.spacing.xs,
      justifyContent: 'flex-end',
    },
  });

const createRowStyles = (
  theme: ReturnType<typeof useAppTheme>,
  density: ReturnType<typeof getResponsiveDensity>,
  imageHeight: number,
  rowImageWidth: number,
  shouldStackRow: boolean,
) =>
  StyleSheet.create({
    itemCard: {
      marginBottom: theme.spacing.md,
      flexDirection: 'row',
      gap: theme.spacing.md,
      alignItems: 'flex-start',
    },
    itemCardStacked: {
      flexDirection: 'column',
      gap: density.sectionCardCompactGap,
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
    itemInfo: {
      flex: 1,
      gap: theme.spacing.sm,
      minWidth: 0,
    },
    itemName: {
      color: theme.colors.onSurface,
      fontWeight: '700',
    },
    priceRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: theme.spacing.sm,
    },
    priceLabel: {
      color: theme.colors.onSurfaceVariant,
      fontSize: theme.typography.sectionLabel.fontSize,
      lineHeight: theme.typography.sectionLabel.lineHeight,
      letterSpacing: theme.typography.sectionLabel.letterSpacing,
      textTransform: 'uppercase',
      fontWeight: theme.typography.sectionLabel.fontWeight,
    },
    itemPrice: {
      color: theme.colors.secondary,
      fontSize: density.buttonRegularFontSize + 2,
      fontWeight: '700',
      flexShrink: 1,
      textAlign: 'right',
    },
    controlsRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      flexWrap: 'wrap',
      gap: theme.spacing.sm,
    },
    controlsColumn: {
      flexDirection: 'column',
      alignItems: 'flex-start',
    },
    subtotalBlock: {
      alignItems: 'flex-end',
      gap: theme.spacing.xxs,
      minWidth: shouldStackRow ? 0 : 92,
      maxWidth: shouldStackRow ? '100%' : 200,
    },
    subtotalBlockStacked: {
      alignItems: 'flex-start',
    },
    subtotalLabel: {
      color: theme.colors.onSurfaceVariant,
      fontSize: theme.typography.sectionLabel.fontSize,
      lineHeight: theme.typography.sectionLabel.lineHeight,
      letterSpacing: theme.typography.sectionLabel.letterSpacing,
      textTransform: 'uppercase',
      fontWeight: theme.typography.sectionLabel.fontWeight,
    },
    subtotalValue: {
      color: theme.colors.secondary,
      fontWeight: '800',
      fontSize: density.buttonRegularFontSize + 2,
      lineHeight: density.buttonRegularLineHeight + 2,
      maxWidth: shouldStackRow ? '100%' : 180,
      textAlign: 'right',
    },
    removeButton: {
      alignSelf: 'flex-start',
      marginTop: theme.spacing.none,
    },
  });
