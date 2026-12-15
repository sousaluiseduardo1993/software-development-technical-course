import { useCallback, useMemo, useState } from 'react';
import { Alert, FlatList, StyleSheet, View, type ListRenderItem } from 'react-native';
import { Divider, Snackbar, Text } from 'react-native-paper';
import { AppHeader } from '../components/AppHeader';
import { CustomButton } from '../components/CustomButton';
import { EmptyState } from '../components/EmptyState';
import { QuantityStepper } from '../components/QuantityStepper';
import { SafeImage } from '../components/SafeImage';
import { ScreenContainer } from '../components/ScreenContainer';
import { SectionCard } from '../components/SectionCard';
import { useCart } from '../context/CartContext';
import { useAppTheme } from '../theme';
import type { CartItem, RootScreenProps } from '../types';
import { formatCurrency } from '../utils/formatCurrency';
import { normalizeProduct } from '../utils/normalizeProduct';

export function CartScreen({ navigation }: RootScreenProps<'Cart'>) {
  const { items, subtotal, addToCart, decreaseQuantity, removeFromCart, clearCart } = useCart();
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');

  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const normalizedItems = useMemo(
    () =>
      items.map((item) => ({
        ...item,
        product: normalizeProduct(item.product),
        quantity: item.quantity > 0 ? item.quantity : 1,
      })),
    [items],
  );

  const total = subtotal;

  const showFeedback = useCallback((message: string) => {
    setSnackbarMessage(message);
    setSnackbarVisible(true);
  }, []);

  const handleClearCart = useCallback(() => {
    Alert.alert('Limpar carrinho', 'Deseja remover todos os itens?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Limpar',
        style: 'destructive',
        onPress: () => {
          clearCart();
          showFeedback('Carrinho limpo com sucesso.');
        },
      },
    ]);
  }, [clearCart, showFeedback]);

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

  const handleRemove = useCallback(
    (item: CartItem) => {
      Alert.alert('Remover item', `Deseja remover ${item.product.name} do carrinho?`, [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: () => {
            removeFromCart(item.product.id);
            showFeedback('Item removido do carrinho.');
          },
        },
      ]);
    },
    [removeFromCart, showFeedback],
  );

  const renderItem = useCallback<ListRenderItem<CartItem>>(
    ({ item }) => (
      <CartRow
        item={item}
        onIncrease={() => handleIncrease(item)}
        onDecrease={() => handleDecrease(item)}
        onRemove={() => handleRemove(item)}
      />
    ),
    [handleIncrease, handleDecrease, handleRemove],
  );

  const listHeader = useMemo(
    () => (
      <AppHeader
        title="Carrinho"
        subtitle="Revise os produtos antes do checkout."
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
      <SectionCard style={styles.summary} elevation={2}>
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

        <View style={styles.summaryRow}>
          <Text variant="titleMedium" style={styles.totalLabel}>
            Total
          </Text>
          <Text variant="titleMedium" style={styles.totalValue}>
            {formatCurrency(total)}
          </Text>
        </View>

        <CustomButton label="Finalizar compra" onPress={() => navigation.navigate('Checkout')} />
        <CustomButton label="Continuar comprando" variant="secondary" onPress={() => navigation.navigate('List')} />
      </SectionCard>
    ),
    [navigation, styles, subtotal, total],
  );

  if (normalizedItems.length === 0) {
    return (
      <ScreenContainer>
        <EmptyState
          title="Seu carrinho esta vazio"
          description="Adicione produtos para simular a compra no app."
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
      />

      <Snackbar visible={snackbarVisible} onDismiss={() => setSnackbarVisible(false)} duration={2000}>
        {snackbarMessage}
      </Snackbar>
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
  const styles = useMemo(() => createStyles(theme), [theme]);
  const canDecrease = item.quantity > 1;

  return (
    <SectionCard style={styles.itemCard} compact elevation={1}>
      <SafeImage source={item.product.localImage} uri={item.product.image} style={styles.itemImage} variant="cart" />

      <View style={styles.itemInfo}>
        <Text variant="titleMedium" style={styles.itemName}>
          {item.product.name}
        </Text>
        <Text style={styles.itemPrice}>{formatCurrency(item.product.price)}</Text>

        <QuantityStepper
          value={item.quantity}
          onIncrease={onIncrease}
          onDecrease={onDecrease}
          canDecrease={canDecrease}
        />

        <CustomButton label="Remover" variant="text" onPress={onRemove} style={styles.removeButton} />
      </View>
    </SectionCard>
  );
}

const createStyles = (theme: ReturnType<typeof useAppTheme>) =>
  StyleSheet.create({
    content: {
      paddingHorizontal: theme.layout.screen.horizontalPadding,
      paddingTop: theme.layout.screen.verticalPadding,
      paddingBottom: theme.spacing.xl + theme.spacing.xs,
    },
    itemCard: {
      marginBottom: theme.spacing.md,
      padding: theme.spacing.md,
    },
    itemImage: {
      width: '100%',
    },
    itemInfo: {
      gap: theme.spacing.sm,
    },
    itemName: {
      color: theme.colors.onSurface,
      fontWeight: '700',
    },
    itemPrice: {
      color: theme.colors.secondary,
      fontSize: 16,
      fontWeight: '700',
    },
    removeButton: {
      alignSelf: 'flex-start',
      marginTop: -theme.spacing.xs,
    },
    summary: {
      marginTop: theme.spacing.sm,
    },
    summaryTitle: {
      color: theme.colors.onSurface,
      fontWeight: '700',
    },
    summaryRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    summaryLabel: {
      color: theme.colors.onSurfaceVariant,
    },
    summaryValue: {
      color: theme.colors.onSurface,
      fontWeight: '600',
    },
    divider: {
      backgroundColor: theme.colors.outline,
    },
    totalLabel: {
      color: theme.colors.onSurface,
      fontWeight: '700',
    },
    totalValue: {
      color: theme.colors.secondary,
      fontWeight: '800',
    },
  });
