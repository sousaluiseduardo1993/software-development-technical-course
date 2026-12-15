import { Pressable, Text, VStack } from "native-base";
import type { Product } from "../types";
import { useCurrency } from "../hooks/useCurrency";
import { resolveProductImage } from "../hooks/useProductImage";
import { CardImage } from "./CardImage";
import { SurfaceCard } from "./SurfaceCard";

type ProductCardProps = {
  product: Product;
  onPress: () => void;
};

export function ProductCard({ product, onPress }: ProductCardProps) {
  const image = resolveProductImage(product.imageKey);
  const price = useCurrency(product.priceCents);

  return (
    <Pressable onPress={onPress} mb={4} w="100%" maxW="100%">
      <SurfaceCard p={1}>
        <CardImage source={image} alt={product.name} aspectRatio={4 / 3} />
        <VStack p={3} space={1}>
          <Text fontWeight="bold" fontSize="md" color="text.primary">
            {product.name}
          </Text>
          <Text color="text.secondary" fontSize="xs" numberOfLines={2}>
            {product.description}
          </Text>
          <Text mt={2} color="primary.700" fontWeight="bold" fontSize="lg">
            {price}
          </Text>
          <Text mt={1} color="primary.600" fontWeight="semibold">
            Ver detalhes
          </Text>
        </VStack>
      </SurfaceCard>
    </Pressable>
  );
}
