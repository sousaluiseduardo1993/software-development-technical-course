import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { CartNavbarIcon } from '../components/CartNavbarIcon';
import { useCart } from '../context/CartContext';
import { CartScreen } from '../screens/CartScreen';
import { CheckoutScreen } from '../screens/CheckoutScreen';
import { ConfirmationScreen } from '../screens/ConfirmationScreen';
import { ErrorScreen } from '../screens/ErrorScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { PaymentScreen } from '../screens/PaymentScreen';
import { ProductDetailsScreen } from '../screens/ProductDetailsScreen';
import { ProductListScreen } from '../screens/ProductListScreen';
import { useAppTheme } from '../theme';
import type { HomeStackParamList } from '../types';

const Stack = createNativeStackNavigator<HomeStackParamList>();

export function HomeStack() {
  const currentTheme = useAppTheme();
  const { itemCount } = useCart();

  return (
    <Stack.Navigator
      initialRouteName="Home"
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
        headerRight: () => <CartNavbarIcon itemCount={itemCount} onPress={() => navigation.navigate('Cart')} />,
      })}
    >
      <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Inicio' }} />
      <Stack.Screen name="List" component={ProductListScreen} options={{ title: 'Produtos' }} />
      <Stack.Screen name="Details" component={ProductDetailsScreen} options={{ title: 'Detalhes' }} />
      <Stack.Screen name="Cart" component={CartScreen} options={{ title: 'Itens' }} />
      <Stack.Screen name="Checkout" component={CheckoutScreen} options={{ title: 'Checkout' }} />
      <Stack.Screen name="Payment" component={PaymentScreen} options={{ title: 'Pagamento' }} />
      <Stack.Screen
        name="Confirmation"
        component={ConfirmationScreen}
        options={{
          title: 'Confirmacao',
          gestureEnabled: false,
        }}
      />
      <Stack.Screen name="Error" component={ErrorScreen} options={{ title: 'Erro no pagamento' }} />
    </Stack.Navigator>
  );
}
