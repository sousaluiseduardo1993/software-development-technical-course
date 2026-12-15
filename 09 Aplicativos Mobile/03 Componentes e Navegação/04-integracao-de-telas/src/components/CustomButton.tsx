import { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { Button, type ButtonProps } from 'react-native-paper';
import { useAppTheme } from '../theme';

export type CustomButtonVariant = 'primary' | 'secondary' | 'text';

type CustomButtonProps = Omit<ButtonProps, 'children' | 'mode' | 'onPress'> & {
  label: string;
  onPress: () => void;
  variant?: CustomButtonVariant;
};

const modeByVariant: Record<CustomButtonVariant, ButtonProps['mode']> = {
  primary: 'contained',
  secondary: 'outlined',
  text: 'text',
};

export function CustomButton({ label, onPress, variant = 'primary', style, ...rest }: CustomButtonProps) {
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <Button
      mode={modeByVariant[variant]}
      onPress={onPress}
      style={[styles.button, style]}
      contentStyle={styles.content}
      labelStyle={styles.label}
      {...rest}
    >
      {label}
    </Button>
  );
}

const createStyles = (theme: ReturnType<typeof useAppTheme>) =>
  StyleSheet.create({
    button: {
      borderRadius: theme.radius.md,
    },
    content: {
      minHeight: theme.components.button.minHeight,
    },
    label: {
      fontSize: theme.typography.button.fontSize,
      lineHeight: theme.typography.button.lineHeight,
      fontWeight: theme.typography.button.fontWeight,
      letterSpacing: theme.typography.button.letterSpacing,
    },
  });
