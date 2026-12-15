import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Text, VStack } from "native-base";
import { Button, CardImage, Screen, SurfaceCard } from "../../../components";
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
        <SurfaceCard p={1}>
          <CardImage source={coverImage} alt="Tech Delivery" aspectRatio={16 / 9} />
        </SurfaceCard>

        <VStack alignItems="center" space={2}>
          <Text fontSize="3xl" fontWeight="bold" color="text.primary">
            Tech Delivery
          </Text>
          <Text textAlign="center" color="text.secondary">
            Tudo para sua estacao tech em poucos toques.
          </Text>
        </VStack>

        <VStack space={3} w="100%" maxW="100%">
          <Button title="Entrar" onPress={handleEnter} />
          <Button
            title="Continuar como visitante"
            intent="secondary"
            onPress={() => void handleGuest()}
          />
        </VStack>
      </VStack>
    </Screen>
  );
}
