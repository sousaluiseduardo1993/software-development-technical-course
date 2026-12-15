import { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { Button, type ButtonProps } from 'react-native-paper';
import { getResponsiveDensity, useAppTheme } from '../theme';
import { useDevice } from '../theme/useDevice';

export type CustomButtonVariant = 'primary' | 'secondary' | 'text';
export type CustomButtonSize = 'compact' | 'regular' | 'large';

type CustomButtonProps = Omit<ButtonProps, 'children' | 'mode' | 'onPress'> & {
  label: string;
  onPress: () => void;
  variant?: CustomButtonVariant;
  size?: CustomButtonSize;
  usage?: 'primaryAction' | 'secondaryAction' | 'tertiaryAction';
};

const modeByVariant: Record<CustomButtonVariant, ButtonProps['mode']> = {
  primary: 'contained',
  secondary: 'outlined',
  text: 'text',
};

export function CustomButton({
  label,
  onPress,
  variant = 'primary',
  size = 'regular',
  style,
  disabled,
  ...rest
}: CustomButtonProps) {
  const theme = useAppTheme();
  const { width } = useDevice();
  const density = useMemo(() => getResponsiveDensity(theme, width), [theme, width]);
  const styles = useMemo(() => createStyles(theme, density), [density, theme]);
  const labelLength = useMemo(() => label.trim().length, [label]);
  const isDisabled = Boolean(disabled || rest.loading);
  const buttonColor = variant === 'primary' ? theme.colors.primary : undefined;
  const textColor =
    variant === 'primary'
      ? theme.colors.onPrimary
      : variant === 'secondary'
        ? theme.colors.onSurface
        : theme.colors.onSurfaceVariant;
  const adaptiveLabelStyle = useMemo(() => {
    const {
      compactButtonLabelSoftLimit,
      compactButtonLabelHardLimit,
      regularButtonLabelSoftLimit,
      regularButtonLabelHardLimit,
    } = theme.layout.responsive;

    if (size === 'compact') {
      if (labelLength >= compactButtonLabelHardLimit) {
        return styles.compactLabelTight;
      }

      if (labelLength >= compactButtonLabelSoftLimit) {
        return styles.compactLabelReduced;
      }

      return null;
    }

    if (size === 'regular') {
      if (labelLength >= regularButtonLabelHardLimit) {
        return styles.regularLabelTight;
      }

      if (labelLength >= regularButtonLabelSoftLimit) {
        return styles.regularLabelReduced;
      }

      return null;
    }

    if (labelLength >= regularButtonLabelHardLimit + 2) {
      return styles.largeLabelReduced;
    }

    return null;
  }, [labelLength, size, styles, theme.layout.responsive]);

  const variantStyles = useMemo(
    () =>
      ({
        primary: {
          button: styles.primaryButton,
          content: styles.primaryContent,
          label: styles.primaryLabel,
        },
        secondary: {
          button: styles.secondaryButton,
          content: styles.secondaryContent,
          label: styles.secondaryLabel,
        },
        text: {
          button: styles.textButton,
          content: styles.textContent,
          label: styles.textLabel,
        },
      })[variant],
    [styles, variant],
  );

  const sizeStyles = useMemo(
    () =>
      ({
        compact: {
          content: styles.compactContent,
          label: styles.compactLabel,
        },
        regular: {
          content: styles.regularContent,
          label: styles.regularLabel,
        },
        large: {
          content: styles.largeContent,
          label: styles.largeLabel,
        },
      })[size],
    [size, styles],
  );

  return (
    <Button
      mode={modeByVariant[variant]}
      onPress={onPress}
      style={[styles.button, variantStyles.button, isDisabled ? styles.buttonDisabled : null, style]}
      disabled={isDisabled}
      contentStyle={[styles.content, sizeStyles.content, variantStyles.content]}
      labelStyle={[styles.label, sizeStyles.label, adaptiveLabelStyle, variantStyles.label]}
      buttonColor={buttonColor}
      textColor={textColor}
      uppercase={false}
      compact={size === 'compact'}
      rippleColor={theme.colors.elevation.level3}
      {...rest}
    >
      {label}
    </Button>
  );
}

const createStyles = (theme: ReturnType<typeof useAppTheme>, density: ReturnType<typeof getResponsiveDensity>) =>
  StyleSheet.create({
    button: {
      borderRadius: theme.radius.md,
      overflow: 'hidden',
      margin: theme.spacing.none,
      minHeight: theme.touchTargets.min,
      justifyContent: 'center',
      alignSelf: 'stretch',
      maxWidth: '100%',
    },
    buttonDisabled: {
      opacity: theme.states.disabledOpacity,
    },
    content: {
      paddingHorizontal: density.buttonRegularPaddingHorizontal,
      justifyContent: 'center',
      minWidth: 0,
    },
    label: {
      fontWeight: theme.typography.button.fontWeight,
      letterSpacing: theme.typography.button.letterSpacing,
      textAlign: 'center',
      includeFontPadding: false,
      flexShrink: 1,
      flexWrap: 'nowrap',
      minWidth: 0,
    },
    compactContent: {
      minHeight: density.buttonCompactHeight,
      paddingHorizontal: density.buttonCompactPaddingHorizontal,
      paddingVertical: density.buttonCompactPaddingVertical,
    },
    compactLabel: {
      fontSize: density.buttonCompactFontSize,
      lineHeight: density.buttonCompactLineHeight,
    },
    compactLabelReduced: {
      fontSize: Math.max(12, density.buttonCompactFontSize - 1),
      lineHeight: Math.max(16, density.buttonCompactLineHeight - 1),
      letterSpacing: 0.1,
    },
    compactLabelTight: {
      fontSize: Math.max(11, density.buttonCompactFontSize - 2),
      lineHeight: Math.max(15, density.buttonCompactLineHeight - 2),
      letterSpacing: 0,
    },
    regularContent: {
      minHeight: density.buttonRegularHeight,
      paddingHorizontal: density.buttonRegularPaddingHorizontal,
      paddingVertical: density.buttonRegularPaddingVertical,
    },
    regularLabel: {
      fontSize: density.buttonRegularFontSize,
      lineHeight: density.buttonRegularLineHeight,
    },
    regularLabelReduced: {
      fontSize: Math.max(13, density.buttonRegularFontSize - 1),
      lineHeight: Math.max(18, density.buttonRegularLineHeight - 1),
    },
    regularLabelTight: {
      fontSize: Math.max(12, density.buttonRegularFontSize - 2),
      lineHeight: Math.max(17, density.buttonRegularLineHeight - 2),
      letterSpacing: 0.05,
    },
    largeContent: {
      minHeight: density.buttonLargeHeight,
      paddingHorizontal: density.buttonLargePaddingHorizontal,
      paddingVertical: density.buttonLargePaddingVertical,
    },
    largeLabel: {
      fontSize: density.buttonLargeFontSize,
      lineHeight: density.buttonLargeLineHeight,
    },
    largeLabelReduced: {
      fontSize: Math.max(14, density.buttonLargeFontSize - 1),
      lineHeight: Math.max(20, density.buttonLargeLineHeight - 1),
    },
    primaryButton: {
      elevation: theme.elevation.low,
      borderWidth: 0,
    },
    primaryContent: {},
    primaryLabel: {
      color: theme.colors.onPrimary,
    },
    secondaryButton: {
      borderColor: theme.colors.outline,
      borderWidth: 1,
      backgroundColor: theme.colors.surface,
    },
    secondaryContent: {},
    secondaryLabel: {
      color: theme.colors.onSurface,
      fontWeight: '600',
      letterSpacing: theme.typography.button.letterSpacing,
    },
    textButton: {
      borderRadius: theme.radius.pill,
      alignSelf: 'flex-start',
      backgroundColor: 'transparent',
      minHeight: density.buttonCompactHeight,
      maxWidth: '100%',
    },
    textContent: {
      paddingHorizontal: density.buttonCompactPaddingHorizontal,
      paddingVertical: density.buttonCompactPaddingVertical,
      minHeight: density.buttonCompactHeight,
    },
    textLabel: {
      color: theme.colors.onSurfaceVariant,
      fontWeight: '600',
      letterSpacing: theme.typography.tabLabel.letterSpacing,
    },
  });
