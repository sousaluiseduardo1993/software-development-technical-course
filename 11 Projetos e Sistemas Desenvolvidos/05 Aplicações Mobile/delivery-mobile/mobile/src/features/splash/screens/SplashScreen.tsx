import { Box, Center, Spinner, Text, VStack } from "native-base";
import { CardImage } from "../../../components";

const coverImage = require("../../../assets/images/banners/capa.png");

export function SplashScreen() {
  return (
    <Center flex={1} bg="primary.900" px={6}>
      <VStack alignItems="center" space={6}>
        <Box w={56} maxW={56}>
          <CardImage source={coverImage} alt="Tech Delivery" height={56} radius="xl" />
        </Box>
        <Text color="text.inverse" fontSize="2xl" fontWeight="bold">
          Tech Delivery
        </Text>
        <Spinner color="primary.200" size="lg" />
        <Text color="primary.100" fontSize="sm">
          Preparando sua experiencia...
        </Text>
      </VStack>
    </Center>
  );
}
