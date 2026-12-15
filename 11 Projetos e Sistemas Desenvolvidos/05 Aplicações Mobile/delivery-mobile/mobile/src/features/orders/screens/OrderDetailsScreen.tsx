import { useEffect, useState } from "react";
import { useRoute } from "@react-navigation/native";
import type { RouteProp } from "@react-navigation/native";
import { Box, HStack, Spinner, Text, VStack, useToast } from "native-base";
import { AppHeader, CardImage, EmptyState, Screen, SurfaceCard } from "../../../components";
import { parseApiError } from "../../../hooks/parseApiError";
import { useCurrency } from "../../../hooks/useCurrency";
import { resolveProductImage } from "../../../hooks/useProductImage";
import { ordersService, storageService } from "../../../services";
import { useAuthStore } from "../../../store";
import type { MainStackParamList, Order } from "../../../types";

type Route = RouteProp<MainStackParamList, "OrderDetails">;

const statusMeta: Record<Order["status"], { label: string; color: string }> = {
  pending: { label: "Pendente", color: "warning.600" },
  processing: { label: "Em preparo", color: "primary.600" },
  delivered: { label: "Entregue", color: "success.600" },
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
      <VStack flex={1} justifyContent="center" alignItems="center" bg="background.default">
        <Spinner />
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
      <AppHeader
        title={`Pedido #${order.id}`}
        subtitle="Detalhes do pedido"
        rightContent={
          <Text color={statusMeta[order.status].color} fontWeight="semibold" fontSize="sm">
            {statusMeta[order.status].label}
          </Text>
        }
      />

      {!token ? (
        <Box bg="warning.50" borderRadius="xl" borderWidth={1} borderColor="warning.200" p={3} mb={4}>
          <Text color="warning.700" fontSize="sm">
            Pedido salvo localmente no modo visitante.
          </Text>
        </Box>
      ) : null}

      <SurfaceCard mb={4}>
        <Text color="text.secondary" fontSize="sm">
          Entrega para:
        </Text>
        <Text mt={1} color="text.primary" fontWeight="bold">
          {order.recipientName}
        </Text>
        <Text color="text.secondary">{order.phone}</Text>
        <Text color="text.secondary">{order.addressLine}</Text>
        {order.city || order.state ? (
          <Text color="text.secondary">
            {[order.city, order.state].filter(Boolean).join(" / ")}
          </Text>
        ) : null}
        {order.zipCode ? <Text color="text.secondary">CEP: {order.zipCode}</Text> : null}
      </SurfaceCard>

      <VStack space={3}>
        {order.items.map((item) => (
          <SurfaceCard key={item.id} p={3}>
            <HStack space={3} alignItems="flex-start">
              <CardImage
                source={resolveProductImage(item.product.imageKey)}
                alt={item.product.name}
                height={20}
                radius="xl"
                containerProps={{
                  w: 20,
                  maxW: 20,
                  flexShrink: 0,
                  borderWidth: 1,
                  borderColor: "border.default",
                }}
              />
              <VStack flex={1} minW={0}>
                <Text color="text.primary" fontWeight="bold">
                  {item.product.name}
                </Text>
                <Text color="text.secondary" fontSize="xs">
                  {item.quantity}x {useCurrency(item.unitPriceCents)}
                </Text>
                <Text color="primary.700" mt={1} fontWeight="bold">
                  {useCurrency(item.lineTotalCents)}
                </Text>
              </VStack>
            </HStack>
          </SurfaceCard>
        ))}
      </VStack>

      <Box mt={5} mb={2}>
        <Text color="text.secondary">Subtotal: {useCurrency(order.subtotalCents)}</Text>
        <Text color="text.primary" fontWeight="bold" fontSize="xl">
          Total: {useCurrency(order.totalCents)}
        </Text>
      </Box>
    </Screen>
  );
}
