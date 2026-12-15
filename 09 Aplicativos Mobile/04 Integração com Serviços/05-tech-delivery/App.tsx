import 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { CartProvider } from './src/context/CartContext';
import { UserProvider } from './src/context/UserContext';
import { AppNavigator } from './src/navigation';
import { navigationTheme, theme } from './src/theme';

export default function App() {
  return (
    <SafeAreaProvider>
      <PaperProvider theme={theme}>
        <NavigationContainer theme={navigationTheme}>
          <UserProvider>
            <CartProvider>
              <StatusBar style="light" />
              <AppNavigator />
            </CartProvider>
          </UserProvider>
        </NavigationContainer>
      </PaperProvider>
    </SafeAreaProvider>
  );
}
