import { useEffect, useState } from "react";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Box, Image, Spinner, Text, VStack, useToast } from "native-base";
import type { LayoutChangeEvent } from "react-native";
import { AppHeader, Button, EmptyState, Input, ProductCard, Screen, Section } from "../../../components";
import { parseApiError } from "../../../hooks/parseApiError";
import { productsService } from "../../../services";
import { useAuthStore } from "../../../store";
import type { MainStackParamList, RootStackParamList, Product } from "../../../types";

const coverImage = require("../../../assets/images/banners/capa.png");
const curationImage = require("../../../assets/images/banners/curadoria.png");
const shippingImage = require("../../../assets/images/banners/frete.png");

type Navigation = NativeStackNavigationProp<MainStackParamList>;
type RootNavigation = NativeStackNavigationProp<RootStackParamList>;
type PromoBanner = {
  title: string;
  alt: string;
  source: number;
};

const promoBanners: PromoBanner[] = [
  { title: "Curadoria para voce", alt: "Curadoria", source: curationImage },
  { title: "Frete para todo o Brasil", alt: "Frete", source: shippingImage },
];

export function HomeScreen() {
  const navigation = useNavigation<Navigation>();
  const rootNavigation = useNavigation<RootNavigation>();
  const toast = useToast();
  const { user, token, signOut } = useAuthStore();
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [headerBlockHeight, setHeaderBlockHeight] = useState(0);
  const promoCardHeight = headerBlockHeight > 0 ? headerBlockHeight : 96;

  useEffect(() => {
    void loadFeatured();
  }, []);

  async function loadFeatured() {
    try {
      setIsLoading(true);
      const response = await productsService.list({ featured: true });
      setProducts(response);
    } catch (error) {
      toast.show({
        title: "Falha ao carregar destaques",
        description: parseApiError(error),
      });
    } finally {
      setIsLoading(false);
    }
  }

  async function handleAuthAction() {
    if (token) {
      await signOut();
      rootNavigation.navigate("Welcome");
      return;
    }

    rootNavigation.navigate("AuthStack");
  }

  function handleHeaderLayout(event: LayoutChangeEvent) {
    const nextHeight = Math.round(event.nativeEvent.layout.height);

    if (nextHeight <= 0) {
      return;
    }

    setHeaderBlockHeight((currentHeight) =>
      currentHeight === nextHeight ? currentHeight : nextHeight
    );
  }

  return (
    <Screen>
      <Box onLayout={handleHeaderLayout}>
        <AppHeader
          title={`Ola, ${user?.name ?? "visitante"}`}
          subtitle="Encontre os melhores produtos tech para seu setup."
          rightContent={
            <Button
              title={token ? "Sair" : "Entrar"}
              variant="outline"
              colorScheme="brand"
              w="auto"
              px={4}
              onPress={() => void handleAuthAction()}
            />
          }
        />
      </Box>

      <Box bg="white" borderRadius="xl" shadow={2} p={1} mb={5} w="100%" maxW="100%">
        <Image source={coverImage} alt="Banner principal" w="100%" h={48} borderRadius="lg" resizeMode="cover" />
      </Box>

      <Section title="Buscar produtos">
        <VStack space={3}>
          <Input
            placeholder="Ex: iPhone, MacBook, headset..."
            value={query}
            onChangeText={setQuery}
          />
          <Button
            title="Ver produtos"
            onPress={() =>
              navigation.navigate("Tabs", { screen: "Products", params: { q: query } })
            }
          />
        </VStack>
      </Section>

      {promoBanners.map((banner) => (
        <Section key={banner.title} title={banner.title}>
          <Box borderRadius="xl" bg="white" shadow={2} p={1} w="100%" maxW="100%">
            <Image
              source={banner.source}
              alt={banner.alt}
              w="100%"
              h={promoCardHeight}
              borderRadius="lg"
              resizeMode="cover"
            />
          </Box>
        </Section>
      ))}

      <Section title="Produtos em destaque">
        {isLoading ? (
          <VStack py={8} alignItems="center">
            <Spinner color="brand.500" />
          </VStack>
        ) : products.length === 0 ? (
          <EmptyState title="Nenhum destaque disponivel no momento." />
        ) : (
          products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onPress={() => navigation.navigate("ProductDetails", { productId: product.id })}
            />
          ))
        )}
      </Section>

      <Text mb={2} textAlign="center" color="slate.400" fontSize="xs">
        Tech Delivery MVP
      </Text>
    </Screen>
  );
}
