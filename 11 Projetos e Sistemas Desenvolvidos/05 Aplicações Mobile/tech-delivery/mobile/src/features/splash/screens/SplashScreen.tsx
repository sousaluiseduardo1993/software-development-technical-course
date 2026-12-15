import { Center, Image, Spinner, Text, VStack } from "native-base";

const coverImage = require("../../../assets/images/banners/capa.png");

export function SplashScreen() {
  return (
    <Center flex={1} bg="slate.900" px={6}>
      <VStack alignItems="center" space={6}>
        <Image
          source={coverImage}
          alt="Tech Delivery"
          w={56}
          h={56}
          borderRadius="xl"
          resizeMode="cover"
        />
        <Text color="white" fontSize="2xl" fontWeight="bold">
          Tech Delivery
        </Text>
        <Spinner color="brand.400" size="lg" />
        <Text color="slate.300" fontSize="sm">
          Preparando sua experiencia...
        </Text>
      </VStack>
    </Center>
  );
}
