import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';

export function useTabBarAwareBottomPadding(extraSpace = 24): number {
  const tabBarHeight = useBottomTabBarHeight();
  return tabBarHeight + extraSpace;
}
