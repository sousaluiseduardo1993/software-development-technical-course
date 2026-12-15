import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useCart } from "../hooks/useCart";
import { CartScreen } from "../screens/CartScreen";
import { HomeScreen } from "../screens/HomeScreen";
import { ProductDetailsScreen } from "../screens/ProductDetailsScreen";
import { WelcomeScreen } from "../screens/WelcomeScreen";
import { appTheme } from "../theme";
import type {
  HomeStackParamList,
  RootStackParamList,
  RootTabParamList,
} from "../types/navigation";

const RootStack = createNativeStackNavigator<RootStackParamList>();
const HomeStack = createNativeStackNavigator<HomeStackParamList>();
const Tab = createBottomTabNavigator<RootTabParamList>();

function HomeStackNavigator() {
  return (
    <HomeStack.Navigator screenOptions={{ headerShown: false }}>
      <HomeStack.Screen name="Home" component={HomeScreen} />
      <HomeStack.Screen name="ProductDetails" component={ProductDetailsScreen} />
    </HomeStack.Navigator>
  );
}

function MainTabsNavigator() {
  const { totalItems } = useCart();

  return (
    <Tab.Navigator
      initialRouteName="HomeStack"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: appTheme.colors.primary,
        tabBarInactiveTintColor: appTheme.colors.onSurfaceVariant,
        tabBarStyle: {
          backgroundColor: appTheme.colors.surface,
        },
        tabBarIcon: ({ color, size }) => {
          const iconName = route.name === "Cart" ? "cart-outline" : "home-outline";
          return (
            <MaterialCommunityIcons color={color} name={iconName} size={size} />
          );
        },
      })}
    >
      <Tab.Screen
        name="HomeStack"
        component={HomeStackNavigator}
        options={{ title: "Inicio" }}
      />
      <Tab.Screen
        name="Cart"
        component={CartScreen}
        options={{
          title: "Carrinho",
          tabBarBadge: totalItems > 0 ? totalItems : undefined,
        }}
      />
    </Tab.Navigator>
  );
}

export function AppNavigator() {
  return (
    <RootStack.Navigator
      initialRouteName="Welcome"
      screenOptions={{ headerShown: false }}
    >
      <RootStack.Screen name="Welcome" component={WelcomeScreen} />
      <RootStack.Screen name="MainTabs" component={MainTabsNavigator} />
    </RootStack.Navigator>
  );
}
