import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { HStack, Icon, IconButton, Text, VStack } from "native-base";
import { AppHeader, Button, CardImage, EmptyState, Screen, SurfaceCard } from "../../../components";
import { useCurrency } from "../../../hooks/useCurrency";
import { resolveProductImage } from "../../../hooks/useProductImage";
import { useAuthStore, useCartStore } from "../../../store";
import type { MainStackParamList } from "../../../types";

type Navigation = NativeStackNavigationProp<MainStackParamList>;

export function CartScreen() {
  const navigation = useNavigation<Navigation>();
  const { token } = useAuthStore();
  const { items, updateQuantity, removeItem, subtotalCents } = useCartStore();

  function handleCheckout() {
    navigation.navigate("Checkout");
  }

  return (
    <Screen>
      <AppHeader title="Carrinho" subtitle="Revise seus itens antes de confirmar" />

      {items.length === 0 ? (
        <EmptyState
          title="Seu carrinho esta vazio."
          subtitle="Adicione produtos para seguir para pagamento."
        />
      ) : (
        <VStack space={3}>
          {items.map((item) => (
            <SurfaceCard key={item.product.id}>
              <HStack space={3} alignItems="flex-start">
                <CardImage
                  source={resolveProductImage(item.product.imageKey)}
                  alt={item.product.name}
                  height={22}
                  radius="xl"
                  containerProps={{
                    w: 22,
                    maxW: 22,
                    flexShrink: 0,
                    borderWidth: 1,
                    borderColor: "border.default",
                  }}
                />
                <VStack flex={1} minW={0}>
                  <Text color="text.primary" fontWeight="bold" numberOfLines={2}>
                    {item.product.name}
                  </Text>
                  <Text color="primary.700" mt={1} fontWeight="semibold">
                    {useCurrency(item.product.priceCents)}
                  </Text>

                  <HStack mt={3} alignItems="center" justifyContent="space-between">
                    <HStack alignItems="center" space={2}>
                      <IconButton
                        borderRadius="lg"
                        variant="outline"
                        borderColor="border.default"
                        icon={<Icon as={Ionicons} name="remove" size="sm" color="text.secondary" />}
                        onPress={() =>
                          void updateQuantity(item.product.id, Math.max(item.quantity - 1, 0))
                        }
                        _pressed={{ bg: "background.default" }}
                        accessibilityLabel="Diminuir quantidade"
                      />
                      <Text bold minW={6} textAlign="center">
                        {item.quantity}
                      </Text>
                      <IconButton
                        borderRadius="lg"
                        variant="outline"
                        borderColor="border.default"
                        icon={<Icon as={Ionicons} name="add" size="sm" color="text.secondary" />}
                        onPress={() => void updateQuantity(item.product.id, item.quantity + 1)}
                        _pressed={{ bg: "background.default" }}
                        accessibilityLabel="Aumentar quantidade"
                      />
                    </HStack>

                    <IconButton
                      colorScheme="error"
                      variant="ghost"
                      icon={<Icon as={Ionicons} name="trash-outline" size="sm" color="error.500" />}
                      onPress={() => void removeItem(item.product.id)}
                      _pressed={{ bg: "error.50" }}
                      accessibilityLabel="Remover item"
                    />
                  </HStack>
                </VStack>
              </HStack>
            </SurfaceCard>
          ))}
        </VStack>
      )}

      {items.length > 0 ? (
        <SurfaceCard mt={6}>
          <HStack justifyContent="space-between" mb={2}>
            <Text color="text.secondary">Subtotal</Text>
            <Text color="text.primary" fontWeight="bold">
              {useCurrency(subtotalCents())}
            </Text>
          </HStack>
          {!token ? (
            <Text color="text.secondary" fontSize="sm" mb={3}>
              Pedido como visitante fica salvo neste aparelho.
            </Text>
          ) : null}
          <Button title="Ir para pagamento" onPress={handleCheckout} />
        </SurfaceCard>
      ) : null}
    </Screen>
  );
}
