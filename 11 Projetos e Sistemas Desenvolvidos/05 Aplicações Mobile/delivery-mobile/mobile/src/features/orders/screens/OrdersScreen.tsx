import { useEffect, useState } from "react";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { HStack, Pressable, Spinner, Text, VStack, useToast } from "native-base";
import { AppHeader, Button, EmptyState, Screen, SurfaceCard } from "../../../components";
import { parseApiError } from "../../../hooks/parseApiError";
import { useCurrency } from "../../../hooks/useCurrency";
import { ordersService, storageService } from "../../../services";
import { useAuthStore } from "../../../store";
import type { MainStackParamList, Order } from "../../../types";

type Navigation = NativeStackNavigationProp<MainStackParamList>;

const statusMeta: Record<Order["status"], { label: string; color: string }> = {
  pending: { label: "Pendente", color: "warning.600" },
  processing: { label: "Em preparo", color: "primary.600" },
  delivered: { label: "Entregue", color: "success.600" },
};

export function OrdersScreen() {
  const navigation = useNavigation<Navigation>();
  const toast = useToast();
  const { token } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (token) {
      void loadOrders();
      return;
    }

    void loadGuestOrders();
  }, [token]);

  async function loadOrders() {
    try {
      setIsLoading(true);
      const response = await ordersService.list();
      setOrders(response);
    } catch (error) {
      toast.show({
        title: "Falha ao carregar pedidos",
        description: parseApiError(error),
      });
    } finally {
      setIsLoading(false);
    }
  }

  async function loadGuestOrders() {
    setIsLoading(true);
    const guestOrders = await storageService.getGuestOrders();
    setOrders(guestOrders);
    setIsLoading(false);
  }

  async function handleRefresh() {
    if (token) {
      await loadOrders();
      return;
    }

    await loadGuestOrders();
  }

  return (
    <Screen>
      <AppHeader
        title="Meus pedidos"
        subtitle={
          token
            ? "Acompanhe seus pedidos em tempo real"
            : "Pedidos feitos como visitante neste aparelho"
        }
        rightContent={
          <Button
            title="Atualizar"
            intent="secondary"
            w="auto"
            px={4}
            onPress={() => void handleRefresh()}
          />
        }
      />

      {isLoading ? (
        <VStack py={12} alignItems="center">
          <Spinner />
        </VStack>
      ) : orders.length === 0 ? (
        <EmptyState
          title="Nenhum pedido encontrado."
          subtitle={
            token
              ? "Finalize uma compra para ver os detalhes aqui."
              : "Seus pedidos como visitante aparecerao aqui."
          }
        />
      ) : (
        <VStack space={3} mb={2}>
          {orders.map((order) => (
            <Pressable
              key={order.id}
              onPress={() => navigation.navigate("OrderDetails", { orderId: order.id })}
            >
              <SurfaceCard>
                <HStack justifyContent="space-between" alignItems="center">
                  <Text color="text.primary" fontWeight="bold">
                    Pedido #{order.id}
                  </Text>
                  <Text color={statusMeta[order.status].color} fontWeight="semibold">
                    {statusMeta[order.status].label}
                  </Text>
                </HStack>
                <Text mt={1} color="text.secondary" fontSize="xs">
                  {new Date(order.createdAt).toLocaleString("pt-BR")}
                </Text>
                <HStack justifyContent="space-between" mt={2} alignItems="center">
                  <Text color="text.primary" fontWeight="bold">
                    {useCurrency(order.totalCents)}
                  </Text>
                  <Text color="primary.600" fontWeight="semibold">
                    Ver detalhes
                  </Text>
                </HStack>
              </SurfaceCard>
            </Pressable>
          ))}
        </VStack>
      )}
    </Screen>
  );
}
