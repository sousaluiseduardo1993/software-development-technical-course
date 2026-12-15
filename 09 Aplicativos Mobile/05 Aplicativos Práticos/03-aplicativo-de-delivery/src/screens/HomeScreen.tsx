import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import type { CompositeScreenProps } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useCallback, useEffect, useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { ActivityIndicator, Appbar, Button, FAB, Text } from "react-native-paper";
import { ProductCard } from "../components/ProductCard";
import { useCart } from "../hooks/useCart";
import { getProducts } from "../services/productsService";
import { appTheme } from "../theme";
import type { HomeStackParamList, RootTabParamList } from "../types/navigation";
import type { Product } from "../types/product";

type HomeScreenProps = CompositeScreenProps<
  NativeStackScreenProps<HomeStackParamList, "Home">,
  BottomTabScreenProps<RootTabParamList, "HomeStack">
>;

export function HomeScreen({ navigation }: HomeScreenProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { addItem, totalItems } = useCart();

  const loadProducts = useCallback(async () => {
    try {
      setIsLoading(true);
      setErrorMessage(null);
      const result = await getProducts();
      setProducts(result);
    } catch (error) {
      setErrorMessage("Nao foi possivel carregar o cardapio.");
      console.warn("Falha ao carregar produtos:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  return (
    <View style={styles.container}>
      <Appbar.Header mode="small">
        <Appbar.Content
          title="Delivery Express"
          subtitle="Hamburgueres, pizzas e acompanhamentos"
        />
      </Appbar.Header>

      {isLoading ? (
        <View style={styles.centerContent}>
          <ActivityIndicator animating size="large" />
          <Text variant="bodyLarge">Carregando cardapio...</Text>
        </View>
      ) : null}

      {!isLoading && errorMessage ? (
        <View style={styles.centerContent}>
          <Text variant="bodyLarge">{errorMessage}</Text>
          <Button mode="contained" onPress={loadProducts}>
            Tentar novamente
          </Button>
        </View>
      ) : null}

      {!isLoading && !errorMessage ? (
        <FlatList
          contentContainerStyle={styles.listContent}
          data={products}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ProductCard
              product={item}
              onAdd={() => addItem(item)}
              onPress={() =>
                navigation.navigate("ProductDetails", { productId: item.id })
              }
            />
          )}
          showsVerticalScrollIndicator={false}
        />
      ) : null}

      <FAB
        icon="cart-outline"
        label={totalItems > 0 ? `Carrinho (${totalItems})` : "Carrinho"}
        onPress={() => navigation.getParent()?.navigate("Cart")}
        style={styles.fab}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: appTheme.colors.background,
    flex: 1,
  },
  listContent: {
    paddingBottom: appTheme.spacing.xl + 80,
    paddingHorizontal: appTheme.spacing.md,
    paddingTop: appTheme.spacing.md,
  },
  centerContent: {
    alignItems: "center",
    flex: 1,
    gap: appTheme.spacing.md,
    justifyContent: "center",
    paddingHorizontal: appTheme.spacing.lg,
  },
  fab: {
    backgroundColor: appTheme.colors.primary,
    bottom: appTheme.spacing.lg,
    position: "absolute",
    right: appTheme.spacing.md,
  },
});
