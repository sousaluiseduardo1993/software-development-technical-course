import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { CartNavbarIcon } from '../components/CartNavbarIcon';
import { useCart } from '../context/CartContext';
import { AddAddressScreen } from '../screens/AddAddressScreen';
import { AddressScreen } from '../screens/AddressScreen';
import { EditProfileScreen } from '../screens/EditProfileScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { useAppTheme } from '../theme';
import type { MainTabParamList, ProfileStackParamList } from '../types';

const Stack = createNativeStackNavigator<ProfileStackParamList>();

export function ProfileStack() {
  const currentTheme = useAppTheme();
  const { itemCount } = useCart();

  return (
    <Stack.Navigator
      initialRouteName="Profile"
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
      <Stack.Screen name="Profile" component={ProfileScreen} options={{ title: 'Perfil' }} />
      <Stack.Screen name="EditProfile" component={EditProfileScreen} options={{ title: 'Editar perfil' }} />
      <Stack.Screen name="Address" component={AddressScreen} options={{ title: 'Enderecos' }} />
      <Stack.Screen name="AddAddress" component={AddAddressScreen} options={{ title: 'Novo endereco' }} />
      <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Configuracoes' }} />
    </Stack.Navigator>
  );
}
