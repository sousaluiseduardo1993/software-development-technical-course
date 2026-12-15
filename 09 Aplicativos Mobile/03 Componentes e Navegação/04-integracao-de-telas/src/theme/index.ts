import { DarkTheme as NavigationDarkTheme, type Theme as NavigationTheme } from '@react-navigation/native';
import { MD3DarkTheme, type MD3Theme, useTheme } from 'react-native-paper';

export const palette = {
  primary: '#0A84FF',
  background: '#0F1115',
  surface: '#1C1F26',
  text: '#FFFFFF',
  accent: '#30D158',
};

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;

export const typography = {
  sectionLabel: {
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.3,
    fontWeight: '600' as const,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
  },
  bodyStrong: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '700' as const,
  },
  title: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '700' as const,
  },
  button: {
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: 0.2,
    fontWeight: '700' as const,
  },
} as const;

export const layout = {
  screen: {
    horizontalPadding: spacing.lg,
    verticalPadding: spacing.lg,
    contentGap: spacing.lg,
  },
  breakpoints: {
    compact: 360,
    medium: 560,
    tablet: 960,
  },
  productGrid: {
    gap: spacing.md,
  },
} as const;

export const componentSizes = {
  touch: {
    minTarget: 44,
  },
  button: {
    minHeight: 48,
  },
  input: {
    minHeight: 56,
  },
  image: {
    cardHeight: 168,
    cartHeight: 112,
    heroMinHeight: 220,
    heroMaxHeight: 320,
  },
} as const;

export type AppTheme = MD3Theme & {
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
  layout: typeof layout;
  components: typeof componentSizes;
};

export const theme: AppTheme = {
  ...MD3DarkTheme,
  roundness: radius.md,
  spacing,
  radius,
  typography,
  layout,
  components: componentSizes,
  colors: {
    ...MD3DarkTheme.colors,
    primary: palette.primary,
    secondary: palette.accent,
    tertiary: palette.accent,
    background: palette.background,
    surface: palette.surface,
    surfaceVariant: '#131720',
    onPrimary: '#FFFFFF',
    onSecondary: '#05170D',
    onTertiary: '#05170D',
    onBackground: palette.text,
    onSurface: palette.text,
    onSurfaceVariant: '#95A0B4',
    outline: '#2A2F38',
    outlineVariant: '#20242D',
    error: '#FF453A',
    elevation: {
      ...MD3DarkTheme.colors.elevation,
      level0: 'transparent',
      level1: '#1F242D',
      level2: '#222A36',
      level3: '#263142',
      level4: '#28384C',
      level5: '#2A3F57',
    },
  },
};

export const navigationTheme: NavigationTheme = {
  ...NavigationDarkTheme,
  colors: {
    ...NavigationDarkTheme.colors,
    primary: palette.primary,
    background: palette.background,
    card: palette.surface,
    text: palette.text,
    border: '#2A2F38',
    notification: palette.accent,
  },
};

export function useAppTheme() {
  return useTheme<AppTheme>();
}
