import { useEffect, useState } from "react";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Spinner, Text, VStack, useToast } from "native-base";
import {
  AppHeader,
  Button,
  CardImage,
  EmptyState,
  Input,
  ProductCard,
  Screen,
  Section,
  SurfaceCard,
} from "../../../components";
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
  aspectRatio: number;
  radius: "lg" | "xl";
  surfacePadding: number;
};

const promoBanners: PromoBanner[] = [
  {
    title: "Curadoria para voce",
    alt: "Curadoria",
    source: curationImage,
    aspectRatio: 16 / 9,
    radius: "xl",
    surfacePadding: 0,
  },
  {
    title: "Frete para todo o Brasil",
    alt: "Frete",
    source: shippingImage,
    aspectRatio: 16 / 9,
    radius: "xl",
    surfacePadding: 0,
  },
];

export function HomeScreen() {
  const navigation = useNavigation<Navigation>();
  const rootNavigation = useNavigation<RootNavigation>();
  const toast = useToast();
  const { user, token, signOut } = useAuthStore();
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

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

  return (
    <Screen>
      <AppHeader
        title={`Ola, ${user?.name ?? "visitante"}`}
        subtitle="Encontre os melhores produtos tech para seu setup."
        rightContent={
          <Button
            title={token ? "Sair" : "Entrar"}
            intent="secondary"
            w="auto"
            px={4}
            onPress={() => void handleAuthAction()}
          />
        }
      />

      <SurfaceCard p={0} mb={5} overflow="hidden">
        <CardImage source={coverImage} alt="Banner principal" aspectRatio={16 / 9} radius="xl" />
      </SurfaceCard>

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
          <SurfaceCard p={banner.surfacePadding} overflow="hidden">
            <CardImage
              source={banner.source}
              alt={banner.alt}
              aspectRatio={banner.aspectRatio}
              radius={banner.radius}
            />
          </SurfaceCard>
        </Section>
      ))}

      <Section title="Produtos em destaque">
        {isLoading ? (
          <VStack py={8} alignItems="center">
            <Spinner />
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

      <Text mb={2} textAlign="center" color="text.secondary" fontSize="xs">
        Tech Delivery MVP
      </Text>
    </Screen>
  );
}
