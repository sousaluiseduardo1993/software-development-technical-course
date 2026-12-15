import { DarkTheme as NavigationDarkTheme, type Theme as NavigationTheme } from '@react-navigation/native';
import { MD3DarkTheme, type MD3Theme, useTheme } from 'react-native-paper';
import type { ViewStyle } from 'react-native';
import type { DeviceMode } from '../types';

export type { DeviceMode };

export const palette = {
  primary: '#4A9EFF',
  background: '#0A1017',
  surface: '#141E2A',
  text: '#F4F8FF',
  accent: '#35C47E',
} as const;

export const spacing = {
  none: 0,
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
  compact: 12,
  regular: 16,
  loose: 20,
} as const;

export const radius = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 22,
  pill: 999,
} as const;

export const elevation = {
  low: 1,
  medium: 2,
  high: 3,
} as const;

export const states = {
  pressedOpacity: 0.72,
  strongPressedOpacity: 0.64,
  disabledOpacity: 0.46,
  focusOutlineWidth: 2,
} as const;

export const overlays = {
  scrim: 'rgba(11, 16, 24, 0.78)',
  imageLoader: 'rgba(0, 0, 0, 0.2)',
} as const;

export const touchTargets = {
  min: 44,
  comfortable: 48,
} as const;

export const typography = {
  sectionLabel: {
    fontSize: 11,
    lineHeight: 16,
    letterSpacing: 0.6,
    fontWeight: '600' as const,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
  },
  bodyStrong: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '600' as const,
  },
  title: {
    fontSize: 26,
    lineHeight: 34,
    fontWeight: '700' as const,
  },
  subtitle: {
    fontSize: 18,
    lineHeight: 26,
    fontWeight: '600' as const,
  },
  button: {
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: 0.2,
    fontWeight: '700' as const,
  },
  helper: {
    fontSize: 13,
    lineHeight: 20,
  },
  tabLabel: {
    fontSize: 11,
    lineHeight: 16,
    letterSpacing: 0.1,
    fontWeight: '600' as const,
  },
  pillLabel: {
    fontSize: 11,
    lineHeight: 16,
    letterSpacing: 0.2,
    fontWeight: '700' as const,
  },
} as const;

export const layout = {
  breakpoints: {
    compactPhoneMax: 430,
    phoneMax: 600,
  },
  responsive: {
    stackRowsMaxWidth: 600,
    compactButtonLabelSoftLimit: 14,
    compactButtonLabelHardLimit: 20,
    regularButtonLabelSoftLimit: 18,
    regularButtonLabelHardLimit: 24,
  },
  productGrid: {
    compactPhoneColumns: 1,
    phoneColumns: 2,
    tabletColumns: 3,
    gap: spacing.regular,
  },
  imageHeights: {
    hero: {
      compactPhone: 160,
      phone: 170,
      tablet: 190,
    },
    grid: {
      compactPhone: 130,
      phone: 132,
      tablet: 140,
    },
    cart: {
      compactPhone: 80,
      phone: 84,
      tablet: 88,
    },
  },
  density: {
    compactPhone: {
      maxContentWidth: 430,
      screenHorizontalPadding: spacing.compact,
      screenVerticalPadding: spacing.compact,
      screenBottomPadding: spacing.xl,
      screenContentGap: spacing.compact,
      sectionCardCompactPadding: 12,
      sectionCardCompactGap: 8,
      sectionCardRegularPadding: 14,
      sectionCardRegularGap: 8,
      appHeaderHorizontalPadding: 14,
      appHeaderVerticalPadding: spacing.compact,
      appHeaderTitleFontSize: 17,
      appHeaderTitleLineHeight: 24,
      appHeaderSubtitleFontSize: 13,
      appHeaderSubtitleLineHeight: 18,
      buttonCompactHeight: 36,
      buttonCompactFontSize: 13,
      buttonCompactLineHeight: 16,
      buttonCompactPaddingHorizontal: 12,
      buttonCompactPaddingVertical: 4,
      buttonRegularHeight: 44,
      buttonRegularFontSize: 14,
      buttonRegularLineHeight: 18,
      buttonRegularPaddingHorizontal: 14,
      buttonRegularPaddingVertical: 6,
      buttonLargeHeight: 52,
      buttonLargeFontSize: 16,
      buttonLargeLineHeight: 20,
      buttonLargePaddingHorizontal: 16,
      buttonLargePaddingVertical: 8,
      inputMinHeight: 52,
      inputFontSize: 14,
      inputLineHeight: 20,
      inputPaddingHorizontal: 12,
      inputPaddingVertical: 8,
      inputMultilinePaddingVertical: 12,
      quantityButtonSize: 44,
      quantityValueFontSize: 15,
      quantityValueLineHeight: 20,
    },
    phone: {
      maxContentWidth: 600,
      screenHorizontalPadding: spacing.regular,
      screenVerticalPadding: spacing.compact,
      screenBottomPadding: spacing.xxl,
      screenContentGap: spacing.regular,
      sectionCardCompactPadding: 14,
      sectionCardCompactGap: 8,
      sectionCardRegularPadding: 16,
      sectionCardRegularGap: spacing.compact,
      appHeaderHorizontalPadding: spacing.regular,
      appHeaderVerticalPadding: 14,
      appHeaderTitleFontSize: 18,
      appHeaderTitleLineHeight: 26,
      appHeaderSubtitleFontSize: 14,
      appHeaderSubtitleLineHeight: 20,
      buttonCompactHeight: 36,
      buttonCompactFontSize: 14,
      buttonCompactLineHeight: 18,
      buttonCompactPaddingHorizontal: 12,
      buttonCompactPaddingVertical: 4,
      buttonRegularHeight: 44,
      buttonRegularFontSize: 15,
      buttonRegularLineHeight: 20,
      buttonRegularPaddingHorizontal: 16,
      buttonRegularPaddingVertical: 6,
      buttonLargeHeight: 52,
      buttonLargeFontSize: 17,
      buttonLargeLineHeight: 22,
      buttonLargePaddingHorizontal: 18,
      buttonLargePaddingVertical: 8,
      inputMinHeight: 56,
      inputFontSize: 15,
      inputLineHeight: 22,
      inputPaddingHorizontal: 14,
      inputPaddingVertical: 8,
      inputMultilinePaddingVertical: 14,
      quantityButtonSize: 44,
      quantityValueFontSize: 16,
      quantityValueLineHeight: 22,
    },
    tablet: {
      maxContentWidth: 760,
      screenHorizontalPadding: spacing.loose,
      screenVerticalPadding: spacing.loose,
      screenBottomPadding: spacing.xxxl,
      screenContentGap: spacing.loose,
      sectionCardCompactPadding: 16,
      sectionCardCompactGap: 10,
      sectionCardRegularPadding: 20,
      sectionCardRegularGap: spacing.compact,
      appHeaderHorizontalPadding: spacing.loose,
      appHeaderVerticalPadding: spacing.regular,
      appHeaderTitleFontSize: 20,
      appHeaderTitleLineHeight: 30,
      appHeaderSubtitleFontSize: 15,
      appHeaderSubtitleLineHeight: 22,
      buttonCompactHeight: 40,
      buttonCompactFontSize: 14,
      buttonCompactLineHeight: 18,
      buttonCompactPaddingHorizontal: 14,
      buttonCompactPaddingVertical: 6,
      buttonRegularHeight: 46,
      buttonRegularFontSize: 16,
      buttonRegularLineHeight: 22,
      buttonRegularPaddingHorizontal: 18,
      buttonRegularPaddingVertical: 8,
      buttonLargeHeight: 54,
      buttonLargeFontSize: 18,
      buttonLargeLineHeight: 24,
      buttonLargePaddingHorizontal: 20,
      buttonLargePaddingVertical: 10,
      inputMinHeight: 58,
      inputFontSize: 16,
      inputLineHeight: 24,
      inputPaddingHorizontal: 16,
      inputPaddingVertical: 10,
      inputMultilinePaddingVertical: 16,
      quantityButtonSize: 46,
      quantityValueFontSize: 17,
      quantityValueLineHeight: 24,
    },
  },
} as const;

export const componentSizes = {
  touch: {
    minTarget: touchTargets.min,
    comfortableTarget: touchTargets.comfortable,
  },
  button: {
    compactHeight: layout.density.phone.buttonCompactHeight,
    regularHeight: layout.density.phone.buttonRegularHeight,
    largeHeight: layout.density.phone.buttonLargeHeight,
  },
  input: {
    height: layout.density.phone.inputMinHeight,
  },
  image: {
    cardAspectRatio: 1,
    cartAspectRatio: 1,
    heroAspectRatio: 1.5,
  },
} as const;

export type AppTheme = MD3Theme & {
  spacing: typeof spacing;
  radius: typeof radius;
  elevation: typeof elevation;
  states: typeof states;
  overlays: typeof overlays;
  touchTargets: typeof touchTargets;
  typography: typeof typography;
  layout: typeof layout;
  components: typeof componentSizes;
};

export type DeviceDensity = AppTheme['layout']['density'][DeviceMode];
export type ResponsiveImageContext = keyof AppTheme['layout']['imageHeights'] | 'detail';

export function getResponsiveMode(
  width: number,
  breakpoints: AppTheme['layout']['breakpoints'] = layout.breakpoints,
): DeviceMode {
  if (width <= breakpoints.compactPhoneMax) {
    return 'compactPhone';
  }

  if (width <= breakpoints.phoneMax) {
    return 'phone';
  }

  return 'tablet';
}

export function getResponsiveDensity(theme: AppTheme, width: number): DeviceDensity {
  const mode = getResponsiveMode(width, theme.layout.breakpoints);
  return theme.layout.density[mode];
}

export function shouldStackHorizontalLayout(theme: AppTheme, width: number): boolean {
  return width <= theme.layout.responsive.stackRowsMaxWidth;
}

export function getResponsiveImageHeight(
  theme: AppTheme,
  width: number,
  context: ResponsiveImageContext,
): number | undefined {
  if (context === 'detail') {
    return undefined;
  }

  const mode = getResponsiveMode(width, theme.layout.breakpoints);
  return theme.layout.imageHeights[context][mode];
}

type ScreenContentStyleOptions = {
  width: number;
  topPadding?: number;
  bottomPadding?: number;
  gap?: number;
  grow?: boolean;
};

export function createScreenContentStyle(theme: AppTheme, options: ScreenContentStyleOptions): ViewStyle {
  const density = getResponsiveDensity(theme, options.width);

  const style: ViewStyle = {
    width: '100%',
    maxWidth: density.maxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: density.screenHorizontalPadding,
    paddingTop: options.topPadding ?? density.screenVerticalPadding,
    paddingBottom: options.bottomPadding ?? density.screenBottomPadding,
  };

  if (options.gap !== undefined) {
    style.gap = options.gap;
  } else {
    style.gap = density.screenContentGap;
  }

  if (options.grow) {
    style.flexGrow = 1;
  }

  return style;
}

export function createCenteredScreenContentStyle(theme: AppTheme, width: number, bottomPadding?: number): ViewStyle {
  return {
    flex: 1,
    justifyContent: 'center',
    ...createScreenContentStyle(theme, { width, bottomPadding }),
  };
}

export const theme: AppTheme = {
  ...MD3DarkTheme,
  roundness: radius.md,
  spacing,
  radius,
  elevation,
  states,
  overlays,
  touchTargets,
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
    surfaceVariant: '#1B2735',
    onPrimary: '#FFFFFF',
    onSecondary: '#062413',
    onTertiary: '#062413',
    onBackground: palette.text,
    onSurface: palette.text,
    onSurfaceVariant: '#B1C0D4',
    outline: '#40556D',
    outlineVariant: '#2F4054',
    error: '#FF453A',
    elevation: {
      ...MD3DarkTheme.colors.elevation,
      level0: 'transparent',
      level1: '#162330',
      level2: '#1B2A3A',
      level3: '#223346',
      level4: '#283E55',
      level5: '#2E4963',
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
    border: '#304358',
    notification: palette.accent,
  },
};

export function useAppTheme() {
  return useTheme<AppTheme>();
}
