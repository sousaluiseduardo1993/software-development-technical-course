import { MaterialIcons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HomeStack } from './HomeStack';
import { OrdersStack } from './OrdersStack';
import { ProfileStack } from './ProfileStack';
import { useAppTheme } from '../theme';
import type { MainTabParamList } from '../types';

const Tab = createBottomTabNavigator<MainTabParamList>();

type TabIconName = 'home' | 'receipt' | 'person';

function getTabIconName(routeName: keyof MainTabParamList): TabIconName {
  if (routeName === 'OrdersTab') {
    return 'receipt';
  }

  if (routeName === 'ProfileTab') {
    return 'person';
  }

  return 'home';
}

export function MainTabs() {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const tabBarBottomPadding = Math.max(theme.spacing.xs, insets.bottom);
  const tabBarTopPadding = theme.spacing.xs;
  const baseTabBarHeight = theme.components.touch.minTarget + tabBarTopPadding + tabBarBottomPadding;

  return (
    <Tab.Navigator
      initialRouteName="HomeTab"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.onSurfaceVariant,
        tabBarStyle: {
          backgroundColor: theme.colors.elevation.level1,
          borderTopColor: theme.colors.outlineVariant,
          height: baseTabBarHeight,
          paddingBottom: tabBarBottomPadding,
          paddingTop: tabBarTopPadding,
        },
        tabBarLabelStyle: {
          fontSize: theme.typography.tabLabel.fontSize,
          lineHeight: theme.typography.tabLabel.lineHeight,
          letterSpacing: theme.typography.tabLabel.letterSpacing,
          fontWeight: theme.typography.tabLabel.fontWeight,
        },
        tabBarIcon: ({ color, size }) => (
          <MaterialIcons name={getTabIconName(route.name)} color={color} size={size} />
        ),
      })}
    >
      <Tab.Screen name="HomeTab" component={HomeStack} options={{ title: 'Home' }} />
      <Tab.Screen name="OrdersTab" component={OrdersStack} options={{ title: 'Pedidos' }} />
      <Tab.Screen name="ProfileTab" component={ProfileStack} options={{ title: 'Perfil' }} />
    </Tab.Navigator>
  );
}
