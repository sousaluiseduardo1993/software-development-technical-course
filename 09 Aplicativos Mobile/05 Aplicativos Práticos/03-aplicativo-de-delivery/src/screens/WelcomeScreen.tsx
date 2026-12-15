import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Surface, Text } from "react-native-paper";
import { appTheme } from "../theme";
import type { RootStackParamList } from "../types/navigation";

type WelcomeScreenProps = NativeStackScreenProps<RootStackParamList, "Welcome">;

export function WelcomeScreen({ navigation }: WelcomeScreenProps) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Surface mode="flat" style={styles.contentCard}>
          <Text style={styles.kicker} variant="labelLarge">
            Bem-vindo
          </Text>
          <Text style={styles.title} variant="headlineMedium">
            Delivery Express
          </Text>
          <Text style={styles.subtitle} variant="bodyLarge">
            Receba hamburgueres, pizzas e acompanhamentos em poucos minutos.
          </Text>
          <Button
            contentStyle={styles.buttonContent}
            mode="contained"
            onPress={() =>
              navigation.replace("MainTabs", {
                screen: "HomeStack",
                params: { screen: "Home" },
              })
            }
          >
            Entrar
          </Button>
        </Surface>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: appTheme.colors.background,
    flex: 1,
  },
  container: {
    flex: 1,
    justifyContent: "center",
    padding: appTheme.spacing.lg,
  },
  contentCard: {
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.lg,
    gap: appTheme.spacing.md,
    padding: appTheme.spacing.lg,
  },
  kicker: {
    color: appTheme.colors.primary,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  title: {
    color: appTheme.colors.onSurface,
    fontWeight: "700",
  },
  subtitle: {
    color: appTheme.colors.onSurfaceVariant,
    lineHeight: 24,
    marginBottom: appTheme.spacing.sm,
  },
  buttonContent: {
    paddingVertical: appTheme.spacing.xs,
  },
});
