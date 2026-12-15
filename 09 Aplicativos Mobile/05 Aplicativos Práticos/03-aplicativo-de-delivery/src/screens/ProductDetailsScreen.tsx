import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useEffect, useState } from "react";
import { Image, ScrollView, StyleSheet, View } from "react-native";
import { ActivityIndicator, Appbar, Button, Snackbar, Text } from "react-native-paper";
import { useCart } from "../hooks/useCart";
import { getProductById } from "../services/productsService";
import { appTheme } from "../theme";
import type { HomeStackParamList } from "../types/navigation";
import type { Product } from "../types/product";
import { formatCurrencyBRL } from "../utils/currency";

type ProductDetailsScreenProps = NativeStackScreenProps<
  HomeStackParamList,
  "ProductDetails"
>;

export function ProductDetailsScreen({
  navigation,
  route,
}: ProductDetailsScreenProps) {
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSnackbarVisible, setIsSnackbarVisible] = useState(false);
  const { addItem } = useCart();

  useEffect(() => {
    const loadProduct = async () => {
      try {
        setIsLoading(true);
        const foundProduct = await getProductById(route.params.productId);
        setProduct(foundProduct);
      } catch (error) {
        console.warn("Falha ao buscar detalhes do produto:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadProduct();
  }, [route.params.productId]);

  const handleAddToCart = () => {
    if (!product) {
      return;
    }

    addItem(product);
    setIsSnackbarVisible(true);
  };

  return (
    <View style={styles.container}>
      <Appbar.Header mode="small">
        <Appbar.BackAction onPress={navigation.goBack} />
        <Appbar.Content title="Detalhes do produto" />
      </Appbar.Header>

      {isLoading ? (
        <View style={styles.centerContent}>
          <ActivityIndicator animating size="large" />
          <Text variant="bodyLarge">Carregando detalhes...</Text>
        </View>
      ) : null}

      {!isLoading && !product ? (
        <View style={styles.centerContent}>
          <Text variant="bodyLarge">Produto nao encontrado.</Text>
          <Button mode="contained" onPress={navigation.goBack}>
            Voltar
          </Button>
        </View>
      ) : null}

      {!isLoading && product ? (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Image source={{ uri: product.imageUrl }} style={styles.image} />
          <View style={styles.detailsCard}>
            <Text variant="headlineSmall">{product.name}</Text>
            <Text variant="bodyLarge" style={styles.description}>
              {product.description}
            </Text>
            <Text variant="headlineSmall" style={styles.price}>
              {formatCurrencyBRL(product.price)}
            </Text>
            <Button mode="contained" onPress={handleAddToCart}>
              Adicionar ao carrinho
            </Button>
          </View>
        </ScrollView>
      ) : null}

      <Snackbar
        onDismiss={() => setIsSnackbarVisible(false)}
        visible={isSnackbarVisible}
      >
        Item adicionado ao carrinho.
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: appTheme.colors.background,
    flex: 1,
  },
  centerContent: {
    alignItems: "center",
    flex: 1,
    gap: appTheme.spacing.md,
    justifyContent: "center",
    paddingHorizontal: appTheme.spacing.lg,
  },
  content: {
    gap: appTheme.spacing.lg,
    padding: appTheme.spacing.md,
    paddingBottom: appTheme.spacing.xl,
  },
  image: {
    borderRadius: appTheme.radius.lg,
    height: 260,
    width: "100%",
  },
  detailsCard: {
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.lg,
    gap: appTheme.spacing.md,
    padding: appTheme.spacing.md,
  },
  description: {
    color: appTheme.colors.onSurfaceVariant,
    lineHeight: 22,
  },
  price: {
    color: appTheme.colors.primary,
    fontWeight: "700",
  },
});
