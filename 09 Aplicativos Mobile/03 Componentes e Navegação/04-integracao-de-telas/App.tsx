import 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { CartProvider } from './src/context/CartContext';
import { AppNavigator } from './src/navigation';
import { navigationTheme, theme } from './src/theme';

export default function App() {
  return (
    <SafeAreaProvider>
      <PaperProvider theme={theme}>
        <NavigationContainer theme={navigationTheme}>
          <CartProvider>
            <StatusBar style="light" />
            <AppNavigator />
          </CartProvider>
        </NavigationContainer>
      </PaperProvider>
    </SafeAreaProvider>
  );
}
