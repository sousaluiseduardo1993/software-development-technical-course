import { useCallback, useEffect, useState } from "react";
import { useNavigation, useRoute } from "@react-navigation/native";
import type { RouteProp } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { HStack, Spinner, Switch, Text, VStack, useToast } from "native-base";
import { AppHeader, Button, EmptyState, Input, ProductCard, Screen, Section } from "../../../components";
import { parseApiError } from "../../../hooks/parseApiError";
import { productsService } from "../../../services";
import type { MainStackParamList, MainTabParamList, Product } from "../../../types";

type Route = RouteProp<MainTabParamList, "Products">;
type Navigation = NativeStackNavigationProp<MainStackParamList>;

export function ProductListScreen() {
  const navigation = useNavigation<Navigation>();
  const route = useRoute<Route>();
  const toast = useToast();
  const [query, setQuery] = useState(route.params?.q ?? "");
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadProducts = useCallback(
    async (currentQuery?: string, featured?: boolean) => {
      try {
        setIsLoading(true);
        const response = await productsService.list({
          q: currentQuery?.trim() || undefined,
          featured: featured || undefined,
        });
        setProducts(response);
      } catch (error) {
        toast.show({
          title: "Falha ao carregar produtos",
          description: parseApiError(error),
        });
      } finally {
        setIsLoading(false);
      }
    },
    [toast]
  );

  useEffect(() => {
    setQuery(route.params?.q ?? "");
    void loadProducts(route.params?.q, featuredOnly);
  }, [featuredOnly, loadProducts, route.params?.q]);

  return (
    <Screen>
      <AppHeader title="Produtos" subtitle="Explore o catalogo de tecnologia" />

      <Section title="Busca e filtros">
        <Input
          placeholder="Busque por nome ou descricao"
          value={query}
          onChangeText={setQuery}
        />
        <HStack mt={2} alignItems="center" justifyContent="space-between">
          <HStack alignItems="center" space={2}>
            <Switch
              isChecked={featuredOnly}
              onToggle={(value) => setFeaturedOnly(value)}
              colorScheme="brand"
            />
            <Text color="slate.600">Somente destaques</Text>
          </HStack>
        </HStack>
        <Button mt={3} title="Aplicar filtros" onPress={() => void loadProducts(query, featuredOnly)} />
      </Section>

      {isLoading ? (
        <VStack py={12} alignItems="center">
          <Spinner color="brand.500" />
        </VStack>
      ) : products.length === 0 ? (
        <EmptyState
          title="Nenhum produto encontrado."
          subtitle="Tente ajustar a busca ou remover filtros."
        />
      ) : (
        products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onPress={() => navigation.navigate("ProductDetails", { productId: product.id })}
          />
        ))
      )}
    </Screen>
  );
}
