import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { CartNavbarIcon } from '../components/CartNavbarIcon';
import { useCart } from '../context/CartContext';
import { OrderDetailsScreen } from '../screens/OrderDetailsScreen';
import { OrdersScreen } from '../screens/OrdersScreen';
import { useAppTheme } from '../theme';
import type { MainTabParamList, OrdersStackParamList } from '../types';

const Stack = createNativeStackNavigator<OrdersStackParamList>();

export function OrdersStack() {
  const currentTheme = useAppTheme();
  const { itemCount } = useCart();

  return (
    <Stack.Navigator
      initialRouteName="Orders"
      screenOptions={({ navigation }) => ({
        headerStyle: {
          backgroundColor: currentTheme.colors.surface,
        },
        headerTintColor: currentTheme.colors.onSurface,
        headerTitleStyle: {
          fontWeight: currentTheme.typography.subtitle.fontWeight,
          fontSize: currentTheme.typography.subtitle.fontSize,
          lineHeight: currentTheme.typography.subtitle.lineHeight,
        },
        contentStyle: {
          backgroundColor: currentTheme.colors.background,
        },
        animation: 'slide_from_right',
        headerRight: () => (
          <CartNavbarIcon
            itemCount={itemCount}
            onPress={() => {
              const parentTabs = navigation.getParent<BottomTabNavigationProp<MainTabParamList>>();
              parentTabs?.navigate('HomeTab', { screen: 'Cart' });
            }}
          />
        ),
      })}
    >
      <Stack.Screen name="Orders" component={OrdersScreen} options={{ title: 'Pedidos' }} />
      <Stack.Screen name="OrderDetails" component={OrderDetailsScreen} options={{ title: 'Detalhes do pedido' }} />
    </Stack.Navigator>
  );
}
