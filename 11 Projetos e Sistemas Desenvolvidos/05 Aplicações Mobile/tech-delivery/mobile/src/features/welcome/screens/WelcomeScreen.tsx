import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Box, Image, Text, VStack } from "native-base";
import { Button, Screen } from "../../../components";
import { useAuthStore } from "../../../store";
import type { RootStackParamList } from "../../../types";

const coverImage = require("../../../assets/images/banners/capa.png");

type Navigation = NativeStackNavigationProp<RootStackParamList>;

export function WelcomeScreen() {
  const navigation = useNavigation<Navigation>();
  const { token, signOut } = useAuthStore();

  function handleEnter() {
    if (token) {
      navigation.reset({
        index: 0,
        routes: [{ name: "MainStack" }],
      });
      return;
    }

    navigation.navigate("AuthStack");
  }

  async function handleGuest() {
    if (token) {
      await signOut();
    }

    navigation.reset({
      index: 0,
      routes: [{ name: "MainStack" }],
    });
  }

  return (
    <Screen scroll={false} px={5} py={6}>
      <VStack flex={1} justifyContent="center" alignItems="center" space={6}>
        <Box borderRadius="xl" bg="white" shadow={3} p={1} w="100%" maxW="100%">
          <Image source={coverImage} alt="Tech Delivery" w="100%" h={54} borderRadius="lg" resizeMode="cover" />
        </Box>

        <VStack alignItems="center" space={2}>
          <Text fontSize="3xl" fontWeight="bold" color="slate.900">
            Tech Delivery
          </Text>
          <Text textAlign="center" color="slate.500">
            Tudo para sua estacao tech em poucos toques.
          </Text>
        </VStack>

        <VStack space={3} w="100%" maxW="100%">
          <Button title="Entrar" onPress={handleEnter} />
          <Button
            title="Continuar como visitante"
            variant="outline"
            colorScheme="brand"
            onPress={() => void handleGuest()}
          />
        </VStack>
      </VStack>
    </Screen>
  );
}
