import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Box, HStack, Icon, IconButton, Image, Text, VStack } from "native-base";
import { AppHeader, Button, EmptyState, Screen } from "../../../components";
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
            <Box key={item.product.id} bg="white" borderRadius="xl" shadow={2} p={4} w="100%" maxW="100%">
              <HStack space={3} alignItems="flex-start">
                <Image
                  source={resolveProductImage(item.product.imageKey)}
                  alt={item.product.name}
                  w={22}
                  h={22}
                  borderRadius="xl"
                  borderWidth={1}
                  borderColor="slate.200"
                  resizeMode="cover"
                />
                <VStack flex={1}>
                  <Text color="slate.800" fontWeight="bold" numberOfLines={2}>
                    {item.product.name}
                  </Text>
                  <Text color="brand.600" mt={1} fontWeight="semibold">
                    {useCurrency(item.product.priceCents)}
                  </Text>

                  <HStack mt={3} alignItems="center" justifyContent="space-between">
                    <HStack alignItems="center" space={2}>
                      <IconButton
                        borderRadius="lg"
                        variant="outline"
                        borderColor="slate.300"
                        icon={<Icon as={Ionicons} name="remove" size="sm" color="slate.700" />}
                        onPress={() =>
                          void updateQuantity(item.product.id, Math.max(item.quantity - 1, 0))
                        }
                        _pressed={{ bg: "slate.100" }}
                        accessibilityLabel="Diminuir quantidade"
                      />
                      <Text bold minW={6} textAlign="center">
                        {item.quantity}
                      </Text>
                      <IconButton
                        borderRadius="lg"
                        variant="outline"
                        borderColor="slate.300"
                        icon={<Icon as={Ionicons} name="add" size="sm" color="slate.700" />}
                        onPress={() => void updateQuantity(item.product.id, item.quantity + 1)}
                        _pressed={{ bg: "slate.100" }}
                        accessibilityLabel="Aumentar quantidade"
                      />
                    </HStack>

                    <IconButton
                      colorScheme="red"
                      variant="ghost"
                      icon={<Icon as={Ionicons} name="trash-outline" size="sm" color="red.500" />}
                      onPress={() => void removeItem(item.product.id)}
                      _pressed={{ bg: "red.50" }}
                      accessibilityLabel="Remover item"
                    />
                  </HStack>
                </VStack>
              </HStack>
            </Box>
          ))}
        </VStack>
      )}

      {items.length > 0 ? (
        <Box mt={6} p={4} bg="white" borderRadius="xl" shadow={2}>
          <HStack justifyContent="space-between" mb={2}>
            <Text color="slate.600">Subtotal</Text>
            <Text color="slate.900" fontWeight="bold">
              {useCurrency(subtotalCents())}
            </Text>
          </HStack>
          {!token ? (
            <Text color="slate.500" fontSize="sm" mb={3}>
              Pedido como visitante fica salvo neste aparelho.
            </Text>
          ) : null}
          <Button title="Ir para pagamento" onPress={handleCheckout} />
        </Box>
      ) : null}
    </Screen>
  );
}
