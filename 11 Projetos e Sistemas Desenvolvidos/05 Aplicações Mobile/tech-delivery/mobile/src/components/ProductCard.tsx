import { Box, Image, Pressable, Text, VStack } from "native-base";
import type { Product } from "../types";
import { useCurrency } from "../hooks/useCurrency";
import { resolveProductImage } from "../hooks/useProductImage";

type ProductCardProps = {
  product: Product;
  onPress: () => void;
};

export function ProductCard({ product, onPress }: ProductCardProps) {
  const image = resolveProductImage(product.imageKey);
  const price = useCurrency(product.priceCents);

  return (
    <Pressable onPress={onPress} mb={4} w="100%" maxW="100%">
      <Box bg="white" borderRadius="xl" shadow={2} p={1} w="100%" maxW="100%">
        <Image source={image} alt={product.name} w="100%" h={48} borderRadius="lg" resizeMode="cover" />
        <VStack p={3} space={1}>
          <Text fontWeight="bold" fontSize="md" color="slate.800">
            {product.name}
          </Text>
          <Text color="slate.500" fontSize="xs" numberOfLines={2}>
            {product.description}
          </Text>
          <Text mt={2} color="brand.600" fontWeight="bold" fontSize="lg">
            {price}
          </Text>
          <Text mt={1} color="brand.500" fontWeight="semibold">
            Ver detalhes
          </Text>
        </VStack>
      </Box>
    </Pressable>
  );
}
