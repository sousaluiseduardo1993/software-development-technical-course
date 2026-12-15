import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';
import { getResponsiveMode, useAppTheme, type DeviceMode } from './index';

type UseDeviceResult = {
  width: number;
  mode: DeviceMode;
  isCompact: boolean;
  isPhone: boolean;
  isTablet: boolean;
};

export function useDevice(): UseDeviceResult {
  const theme = useAppTheme();
  const { width } = useWindowDimensions();

  const mode = useMemo(() => getResponsiveMode(width, theme.layout.breakpoints), [theme.layout.breakpoints, width]);

  return useMemo(
    () => ({
      width,
      mode,
      isCompact: mode === 'compactPhone',
      isPhone: mode === 'phone',
      isTablet: mode === 'tablet',
    }),
    [mode, width],
  );
}
