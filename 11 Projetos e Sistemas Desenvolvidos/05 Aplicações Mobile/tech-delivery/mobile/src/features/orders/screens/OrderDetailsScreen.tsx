import { useEffect, useState } from "react";
import { useRoute } from "@react-navigation/native";
import type { RouteProp } from "@react-navigation/native";
import { Box, HStack, Image, Spinner, Text, VStack, useToast } from "native-base";
import { AppHeader, EmptyState, Screen } from "../../../components";
import { parseApiError } from "../../../hooks/parseApiError";
import { useCurrency } from "../../../hooks/useCurrency";
import { resolveProductImage } from "../../../hooks/useProductImage";
import { ordersService, storageService } from "../../../services";
import { useAuthStore } from "../../../store";
import type { MainStackParamList, Order } from "../../../types";

type Route = RouteProp<MainStackParamList, "OrderDetails">;

const statusLabel: Record<Order["status"], string> = {
  pending: "Pendente",
  processing: "Em preparo",
  delivered: "Entregue",
};

export function OrderDetailsScreen() {
  const route = useRoute<Route>();
  const toast = useToast();
  const { token } = useAuthStore();
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (token) {
      void loadDetails();
      return;
    }

    void loadGuestDetails();
  }, [route.params.orderId, token]);

  async function loadDetails() {
    try {
      setIsLoading(true);
      const response = await ordersService.details(route.params.orderId);
      setOrder(response);
    } catch (error) {
      toast.show({
        title: "Falha ao carregar pedido",
        description: parseApiError(error),
      });
      setOrder(null);
    } finally {
      setIsLoading(false);
    }
  }

  async function loadGuestDetails() {
    setIsLoading(true);
    const guestOrders = await storageService.getGuestOrders();
    const localOrder = guestOrders.find((entry) => entry.id === route.params.orderId) ?? null;
    setOrder(localOrder);
    setIsLoading(false);
  }

  if (isLoading) {
    return (
      <VStack flex={1} justifyContent="center" alignItems="center" bg="slate.50">
        <Spinner color="brand.500" />
      </VStack>
    );
  }

  if (!order) {
    return (
      <Screen>
        <AppHeader title="Detalhes do pedido" />
        <EmptyState title="Pedido nao encontrado." />
      </Screen>
    );
  }

  return (
    <Screen>
      <AppHeader title={`Pedido #${order.id}`} subtitle={statusLabel[order.status]} />

      {!token ? (
        <Box bg="brand.50" borderRadius="xl" borderWidth={1} borderColor="brand.100" p={3} mb={4}>
          <Text color="brand.700" fontSize="sm">
            Pedido salvo localmente no modo visitante.
          </Text>
        </Box>
      ) : null}

      <Box bg="white" borderRadius="xl" shadow={2} p={4} mb={4}>
        <Text color="slate.700" fontSize="sm">
          Entrega para:
        </Text>
        <Text mt={1} color="slate.900" fontWeight="bold">
          {order.recipientName}
        </Text>
        <Text color="slate.600">{order.phone}</Text>
        <Text color="slate.600">{order.addressLine}</Text>
        {order.city || order.state ? (
          <Text color="slate.600">
            {[order.city, order.state].filter(Boolean).join(" / ")}
          </Text>
        ) : null}
        {order.zipCode ? <Text color="slate.600">CEP: {order.zipCode}</Text> : null}
      </Box>

      <VStack space={3}>
        {order.items.map((item) => (
          <Box key={item.id} bg="white" borderRadius="xl" shadow={2} p={3}>
            <HStack space={3} alignItems="flex-start">
              <Image
                source={resolveProductImage(item.product.imageKey)}
                alt={item.product.name}
                w={20}
                h={20}
                borderRadius="xl"
                borderWidth={1}
                borderColor="slate.200"
                resizeMode="cover"
              />
              <VStack flex={1}>
                <Text color="slate.900" fontWeight="bold">
                  {item.product.name}
                </Text>
                <Text color="slate.500" fontSize="xs">
                  {item.quantity}x {useCurrency(item.unitPriceCents)}
                </Text>
                <Text color="brand.600" mt={1} fontWeight="bold">
                  {useCurrency(item.lineTotalCents)}
                </Text>
              </VStack>
            </HStack>
          </Box>
        ))}
      </VStack>

      <Box mt={5} mb={2}>
        <Text color="slate.600">Subtotal: {useCurrency(order.subtotalCents)}</Text>
        <Text color="slate.900" fontWeight="bold" fontSize="xl">
          Total: {useCurrency(order.totalCents)}
        </Text>
      </Box>
    </Screen>
  );
}
