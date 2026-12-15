import { useEffect, useState } from "react";
import { useNavigation, useRoute } from "@react-navigation/native";
import type { RouteProp } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Box, Image, Spinner, Text, VStack, useToast } from "native-base";
import { AppHeader, Button, EmptyState, Screen } from "../../../components";
import { parseApiError } from "../../../hooks/parseApiError";
import { useCurrency } from "../../../hooks/useCurrency";
import { resolveProductImage } from "../../../hooks/useProductImage";
import { productsService } from "../../../services";
import { useCartStore } from "../../../store";
import type { MainStackParamList, Product } from "../../../types";

type Route = RouteProp<MainStackParamList, "ProductDetails">;
type Navigation = NativeStackNavigationProp<MainStackParamList>;

export function ProductDetailsScreen() {
  const navigation = useNavigation<Navigation>();
  const route = useRoute<Route>();
  const toast = useToast();
  const { addItem } = useCartStore();
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    void loadProduct();
  }, [route.params.productId]);

  async function loadProduct() {
    try {
      setIsLoading(true);
      const response = await productsService.details(route.params.productId);
      setProduct(response);
    } catch (error) {
      toast.show({
        title: "Erro ao carregar detalhes",
        description: parseApiError(error),
      });
    } finally {
      setIsLoading(false);
    }
  }

  if (isLoading) {
    return (
      <VStack flex={1} justifyContent="center" alignItems="center" bg="slate.50">
        <Spinner color="brand.500" />
      </VStack>
    );
  }

  if (!product) {
    return (
      <Screen>
        <AppHeader title="Produto" />
        <EmptyState title="Produto nao encontrado." />
      </Screen>
    );
  }

  const image = resolveProductImage(product.imageKey);
  const price = useCurrency(product.priceCents);

  return (
    <Screen>
      <AppHeader title="Detalhes do produto" subtitle={product.name} />

      <Box bg="white" borderRadius="xl" shadow={2} p={1} w="100%" maxW="100%">
        <Image source={image} alt={product.name} w="100%" h={64} borderRadius="lg" resizeMode="cover" />
      </Box>

      <Text mt={4} color="slate.900" fontSize="2xl" fontWeight="bold">
        {product.name}
      </Text>
      <Text mt={2} color="slate.600">
        {product.description}
      </Text>
      <Text mt={4} color="brand.600" fontSize="3xl" fontWeight="bold">
        {price}
      </Text>
      <Text mt={1} color="slate.500">
        Estoque disponivel: {product.stock}
      </Text>

      <Button
        title="Adicionar ao carrinho"
        mt={6}
        onPress={async () => {
          await addItem(product);
          toast.show({
            title: "Produto adicionado",
            description: `${product.name} entrou no carrinho.`,
          });
        }}
      />

      <Button
        title="Ir para carrinho"
        mt={3}
        mb={2}
        variant="outline"
        onPress={() => navigation.navigate("Tabs", { screen: "Cart" })}
      />
    </Screen>
  );
}
