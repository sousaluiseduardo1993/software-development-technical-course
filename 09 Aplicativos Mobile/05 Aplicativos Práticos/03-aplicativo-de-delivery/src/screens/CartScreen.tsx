import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import { FlatList, StyleSheet, View } from "react-native";
import {
  Appbar,
  Button,
  Dialog,
  Portal,
  Snackbar,
  Text,
} from "react-native-paper";
import { useState } from "react";
import { CartItemRow } from "../components/CartItemRow";
import { PriceSummary } from "../components/PriceSummary";
import { useCart } from "../hooks/useCart";
import { appTheme } from "../theme";
import type { RootTabParamList } from "../types/navigation";

type CartScreenProps = BottomTabScreenProps<RootTabParamList, "Cart">;

export function CartScreen({ navigation }: CartScreenProps) {
  const [isConfirmVisible, setIsConfirmVisible] = useState(false);
  const [isSnackbarVisible, setIsSnackbarVisible] = useState(false);
  const {
    items,
    totalItems,
    totalPrice,
    increment,
    decrement,
    removeItem,
    clearCart,
    isHydrated,
  } = useCart();

  const handleCheckout = () => {
    setIsConfirmVisible(false);
    clearCart();
    setIsSnackbarVisible(true);
  };

  return (
    <View style={styles.container}>
      <Appbar.Header mode="small">
        <Appbar.Content title="Carrinho" subtitle={`${totalItems} itens`} />
      </Appbar.Header>

      {!isHydrated ? (
        <View style={styles.emptyContainer}>
          <Text variant="bodyLarge">Sincronizando carrinho...</Text>
        </View>
      ) : null}

      {isHydrated && items.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text variant="headlineSmall">Seu carrinho esta vazio</Text>
          <Text style={styles.emptySubtitle} variant="bodyLarge">
            Adicione produtos para concluir seu pedido.
          </Text>
          <Button
            mode="contained"
            onPress={() => navigation.navigate("HomeStack", { screen: "Home" })}
          >
            Ver cardapio
          </Button>
        </View>
      ) : null}

      {isHydrated && items.length > 0 ? (
        <FlatList
          contentContainerStyle={styles.listContent}
          data={items}
          keyExtractor={(item) => item.product.id}
          renderItem={({ item }) => (
            <CartItemRow
              item={item}
              onIncrement={() => increment(item.product.id)}
              onDecrement={() => decrement(item.product.id)}
              onRemove={() => removeItem(item.product.id)}
            />
          )}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={
            <View style={styles.footer}>
              <PriceSummary subtotal={totalPrice} total={totalPrice} />
              <Button mode="contained" onPress={() => setIsConfirmVisible(true)}>
                Finalizar pedido
              </Button>
            </View>
          }
        />
      ) : null}

      <Portal>
        <Dialog visible={isConfirmVisible} onDismiss={() => setIsConfirmVisible(false)}>
          <Dialog.Title>Finalizar pedido</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">
              Deseja confirmar o envio do seu pedido agora?
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setIsConfirmVisible(false)}>Cancelar</Button>
            <Button onPress={handleCheckout}>Confirmar</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      <Snackbar
        onDismiss={() => setIsSnackbarVisible(false)}
        visible={isSnackbarVisible}
      >
        Pedido finalizado com sucesso.
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: appTheme.colors.background,
    flex: 1,
  },
  emptyContainer: {
    alignItems: "center",
    flex: 1,
    gap: appTheme.spacing.md,
    justifyContent: "center",
    paddingHorizontal: appTheme.spacing.lg,
  },
  emptySubtitle: {
    color: appTheme.colors.onSurfaceVariant,
    textAlign: "center",
  },
  listContent: {
    paddingBottom: appTheme.spacing.xl,
    paddingHorizontal: appTheme.spacing.md,
    paddingTop: appTheme.spacing.md,
  },
  footer: {
    gap: appTheme.spacing.md,
    marginTop: appTheme.spacing.md,
  },
});
