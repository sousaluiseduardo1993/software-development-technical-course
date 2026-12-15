import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigation, useRoute } from "@react-navigation/native";
import type { RouteProp } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { Box, Text, useToast, VStack } from "native-base";
import { Button, Input, Screen } from "../../../components";
import { parseApiError } from "../../../hooks/parseApiError";
import { useAuthStore } from "../../../store";
import type { AuthStackParamList, RootStackParamList } from "../../../types";

const registerSchema = z.object({
  name: z.string().min(2, "Nome deve ter no minimo 2 caracteres."),
  email: z.string().email("E-mail invalido."),
  password: z.string().min(6, "Senha deve ter no minimo 6 caracteres."),
});

type RegisterFormData = z.infer<typeof registerSchema>;
type Navigation = NativeStackNavigationProp<AuthStackParamList, "Register">;
type RootNavigation = NativeStackNavigationProp<RootStackParamList>;
type Route = RouteProp<AuthStackParamList, "Register">;

export function RegisterScreen() {
  const navigation = useNavigation<Navigation>();
  const route = useRoute<Route>();
  const toast = useToast();
  const { register, isLoading } = useAuthStore();
  const rootNavigation = navigation.getParent<RootNavigation>();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  const redirectTo = route.params?.redirectTo;

  function handlePostRegister() {
    if (!rootNavigation) {
      return;
    }

    if (!redirectTo) {
      rootNavigation.reset({
        index: 0,
        routes: [{ name: "MainStack" }],
      });
      return;
    }

    if (redirectTo.screen === "Checkout") {
      rootNavigation.reset({
        index: 0,
        routes: [{ name: "MainStack", params: { screen: "Checkout" } }],
      });
      return;
    }

    rootNavigation.reset({
      index: 0,
      routes: [
        {
          name: "MainStack",
          params: {
            screen: "Tabs",
            params: { screen: "Orders" },
          },
        },
      ],
    });
  }

  const onSubmit = async (values: RegisterFormData) => {
    try {
      await register(values);
      handlePostRegister();
    } catch (error) {
      toast.show({
        title: "Falha no cadastro",
        description: parseApiError(error),
      });
    }
  };

  return (
    <Screen keyboardAvoiding px={6}>
      <VStack flex={1} justifyContent="center">
        <Text fontSize="3xl" fontWeight="bold" color="slate.900">
          Criar conta
        </Text>
        <Text color="slate.500" mt={1} mb={8}>
          Crie sua conta para concluir compras com mais rapidez.
        </Text>

        <Controller
          control={control}
          name="name"
          render={({ field: { onChange, value } }) => (
            <Input
              label="Nome"
              placeholder="Seu nome"
              value={value}
              onChangeText={onChange}
              errorMessage={errors.name?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, value } }) => (
            <Input
              label="E-mail"
              placeholder="voce@exemplo.com"
              autoCapitalize="none"
              keyboardType="email-address"
              value={value}
              onChangeText={onChange}
              errorMessage={errors.email?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, value } }) => (
            <Input
              label="Senha"
              placeholder="******"
              secureTextEntry
              value={value}
              onChangeText={onChange}
              errorMessage={errors.password?.message}
            />
          )}
        />

        <Button title="Criar conta" mt={3} onPress={handleSubmit(onSubmit)} isBusy={isLoading} />

        <Box mt={5} alignItems="center">
          <Button
            title="Ja tenho conta"
            variant="ghost"
            colorScheme="slate"
            w="auto"
            px={4}
            onPress={() => navigation.navigate("Login", { redirectTo })}
          />
        </Box>
      </VStack>
    </Screen>
  );
}
