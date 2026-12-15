import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { Box, HStack, Text, VStack, useToast } from "native-base";
import { AppHeader, Button, EmptyState, Input, Screen, SurfaceCard } from "../../../components";
import { parseApiError } from "../../../hooks/parseApiError";
import { useCurrency } from "../../../hooks/useCurrency";
import { ordersService, storageService } from "../../../services";
import { useAuthStore, useCartStore } from "../../../store";
import type { MainStackParamList } from "../../../types";

const checkoutSchema = z.object({
  recipientName: z.string().min(2, "Nome invalido."),
  phone: z.string().min(8, "Telefone invalido."),
  addressLine: z.string().min(5, "Endereco invalido."),
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;
type Navigation = NativeStackNavigationProp<MainStackParamList>;

export function CheckoutScreen() {
  const navigation = useNavigation<Navigation>();
  const toast = useToast();
  const { token } = useAuthStore();
  const { items, subtotalCents, clear } = useCartStore();
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      recipientName: "",
      phone: "",
      addressLine: "",
    },
  });

  const onSubmit = async (data: CheckoutFormData) => {
    if (items.length === 0) {
      toast.show({
        title: "Carrinho vazio",
        description: "Adicione produtos antes de confirmar seu pedido.",
      });
      return;
    }

    try {
      const createdOrder = await ordersService.create({
        items: items.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
        })),
        delivery: data,
      });

      if (!token) {
        await storageService.saveGuestOrder(createdOrder);
      }

      await clear();
      toast.show({
        title: "Pedido confirmado",
        description: token
          ? "Acompanhe o status na tela de pedidos."
          : "Pedido salvo em Meus pedidos neste aparelho.",
      });
      navigation.navigate("Tabs", { screen: "Orders" });
    } catch (error) {
      toast.show({
        title: "Falha ao confirmar pedido",
        description: parseApiError(error),
      });
    }
  };

  if (items.length === 0) {
    return (
      <Screen>
        <AppHeader title="Pagamento" />
        <EmptyState title="Seu carrinho esta vazio." subtitle="Volte e adicione produtos." />
      </Screen>
    );
  }

  return (
    <Screen keyboardAvoiding>
      <AppHeader title="Pagamento" subtitle="Revise seu pedido e confirme" />

      {!token ? (
        <Box bg="warning.50" borderRadius="xl" borderWidth={1} borderColor="warning.200" p={4} mb={4}>
          <Text color="warning.700" fontSize="sm">
            Voce esta comprando como visitante. O pedido ficara disponivel em Meus pedidos neste aparelho.
          </Text>
        </Box>
      ) : null}

      <SurfaceCard mb={4}>
        <Text color="text.primary" fontWeight="bold" fontSize="md">
          Resumo do pedido
        </Text>

        <VStack mt={3} space={2}>
          {items.map((item) => (
            <HStack key={item.product.id} justifyContent="space-between" alignItems="flex-start">
              <Text color="text.secondary" flex={1} mr={3}>
                {item.quantity}x {item.product.name}
              </Text>
              <Text color="text.primary" fontWeight="semibold">
                {useCurrency(item.product.priceCents * item.quantity)}
              </Text>
            </HStack>
          ))}
        </VStack>

        <HStack mt={4} justifyContent="space-between">
          <Text color="text.secondary">Total</Text>
          <Text color="text.primary" fontWeight="bold" fontSize="lg">
            {useCurrency(subtotalCents())}
          </Text>
        </HStack>
      </SurfaceCard>

      <Controller
        control={control}
        name="recipientName"
        render={({ field: { onChange, value } }) => (
          <Input
            label="Nome para entrega"
            value={value}
            onChangeText={onChange}
            errorMessage={errors.recipientName?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="phone"
        render={({ field: { onChange, value } }) => (
          <Input
            label="Telefone"
            value={value}
            onChangeText={onChange}
            keyboardType="phone-pad"
            errorMessage={errors.phone?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="addressLine"
        render={({ field: { onChange, value } }) => (
          <Input
            label="Endereco"
            value={value}
            onChangeText={onChange}
            errorMessage={errors.addressLine?.message}
          />
        )}
      />

      <Button
        title="Confirmar pedido"
        mt={4}
        mb={2}
        onPress={handleSubmit(onSubmit)}
        isBusy={isSubmitting}
      />
    </Screen>
  );
}
