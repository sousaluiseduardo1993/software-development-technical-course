import { Ionicons } from "@expo/vector-icons";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useEffect } from "react";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LoginScreen } from "../features/auth/screens/LoginScreen";
import { RegisterScreen } from "../features/auth/screens/RegisterScreen";
import { CartScreen } from "../features/cart/screens/CartScreen";
import { CheckoutScreen } from "../features/cart/screens/CheckoutScreen";
import { HomeScreen } from "../features/home/screens/HomeScreen";
import { OrderDetailsScreen } from "../features/orders/screens/OrderDetailsScreen";
import { OrdersScreen } from "../features/orders/screens/OrdersScreen";
import { ProductDetailsScreen } from "../features/products/screens/ProductDetailsScreen";
import { ProductListScreen } from "../features/products/screens/ProductListScreen";
import { SplashScreen } from "../features/splash/screens/SplashScreen";
import { WelcomeScreen } from "../features/welcome/screens/WelcomeScreen";
import { useAuthStore, useCartStore } from "../store";
import type {
  AuthStackParamList,
  MainStackParamList,
  MainTabParamList,
  RootStackParamList,
} from "../types";

const RootStack = createNativeStackNavigator<RootStackParamList>();
const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const MainStack = createNativeStackNavigator<MainStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

function AuthNavigator({
  route,
}: NativeStackScreenProps<RootStackParamList, "AuthStack">) {
  const redirectTo = route.params?.redirectTo;

  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen
        name="Login"
        component={LoginScreen}
        initialParams={{ redirectTo }}
      />
      <AuthStack.Screen
        name="Register"
        component={RegisterScreen}
        initialParams={{ redirectTo }}
      />
    </AuthStack.Navigator>
  );
}

function TabNavigator() {
  const insets = useSafeAreaInsets();
  const TAB_EXTRA_LIFT = 12;
  const TAB_BASE_HEIGHT = 64;
  const TAB_ICON_LIFT = 8;
  const TAB_LABEL_LIFT = 6;
  const safeBottomPadding = Math.max(insets.bottom, 8);
  const safeBottomHeight = Math.max(insets.bottom, 8);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: "#ff7d14",
        tabBarInactiveTintColor: "#64748b",
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "600",
          marginTop: 0,
          transform: [{ translateY: -TAB_LABEL_LIFT }],
        },
        tabBarStyle: {
          height: TAB_BASE_HEIGHT + safeBottomHeight + TAB_EXTRA_LIFT,
          paddingBottom: safeBottomPadding + 6,
          paddingTop: 8,
          borderTopWidth: 0,
          backgroundColor: "#ffffff",
        },
        tabBarItemStyle: {
          paddingVertical: 0,
        },
        tabBarIconStyle: {
          transform: [{ translateY: -TAB_ICON_LIFT }],
        },
        tabBarIcon: ({ color, size }) => {
          const iconMap: Record<keyof MainTabParamList, keyof typeof Ionicons.glyphMap> = {
            Home: "home-outline",
            Products: "grid-outline",
            Cart: "cart-outline",
            Orders: "receipt-outline",
          };
          return <Ionicons name={iconMap[route.name]} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: "Inicio" }} />
      <Tab.Screen name="Products" component={ProductListScreen} options={{ title: "Produtos" }} />
      <Tab.Screen name="Cart" component={CartScreen} options={{ title: "Carrinho" }} />
      <Tab.Screen name="Orders" component={OrdersScreen} options={{ title: "Pedidos" }} />
    </Tab.Navigator>
  );
}

function MainNavigator() {
  return (
    <MainStack.Navigator screenOptions={{ headerShown: false }}>
      <MainStack.Screen name="Tabs" component={TabNavigator} />
      <MainStack.Screen name="ProductDetails" component={ProductDetailsScreen} />
      <MainStack.Screen name="Checkout" component={CheckoutScreen} />
      <MainStack.Screen name="OrderDetails" component={OrderDetailsScreen} />
    </MainStack.Navigator>
  );
}

function SplashNavigator() {
  return (
    <NavigationContainer>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        <RootStack.Screen name="Splash" component={SplashScreen} />
      </RootStack.Navigator>
    </NavigationContainer>
  );
}

export function RootNavigator() {
  const { isHydrated, initialize } = useAuthStore();
  const { isHydrated: isCartHydrated, hydrate } = useCartStore();

  useEffect(() => {
    void initialize();
    void hydrate();
  }, [hydrate, initialize]);

  if (!isHydrated || !isCartHydrated) {
    return <SplashNavigator />;
  }

  return (
    <NavigationContainer>
      <RootStack.Navigator
        initialRouteName="Welcome"
        screenOptions={{ headerShown: false }}
      >
        <RootStack.Screen name="Welcome" component={WelcomeScreen} />
        <RootStack.Screen name="AuthStack" component={AuthNavigator} />
        <RootStack.Screen name="MainStack" component={MainNavigator} />
      </RootStack.Navigator>
    </NavigationContainer>
  );
}
