import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { useAppTheme } from '../theme';

type QuantityStepperProps = {
  value: number;
  onIncrease: () => void;
  onDecrease: () => void;
  canDecrease?: boolean;
};

export function QuantityStepper({ value, onIncrease, onDecrease, canDecrease = true }: QuantityStepperProps) {
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View style={styles.container}>
      <Pressable
        onPress={onDecrease}
        disabled={!canDecrease}
        style={({ pressed }) => [
          styles.button,
          !canDecrease && styles.buttonDisabled,
          pressed && canDecrease ? styles.buttonPressed : null,
        ]}
        accessibilityRole="button"
        accessibilityLabel="Diminuir quantidade"
      >
        <Text style={[styles.buttonLabel, !canDecrease && styles.buttonLabelDisabled]}>-</Text>
      </Pressable>

      <Text style={styles.value}>{value}</Text>

      <Pressable
        onPress={onIncrease}
        style={({ pressed }) => [styles.button, pressed ? styles.buttonPressed : null]}
        accessibilityRole="button"
        accessibilityLabel="Aumentar quantidade"
      >
        <Text style={styles.buttonLabel}>+</Text>
      </Pressable>
    </View>
  );
}

const createStyles = (theme: ReturnType<typeof useAppTheme>) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.sm,
    },
    button: {
      width: theme.components.touch.minTarget,
      height: theme.components.touch.minTarget,
      borderRadius: theme.radius.md,
      borderWidth: 1,
      borderColor: theme.colors.outline,
      backgroundColor: theme.colors.surfaceVariant,
      alignItems: 'center',
      justifyContent: 'center',
    },
    buttonPressed: {
      opacity: 0.82,
    },
    buttonDisabled: {
      backgroundColor: theme.colors.elevation.level1,
      borderColor: theme.colors.outlineVariant,
    },
    buttonLabel: {
      color: theme.colors.onSurface,
      fontSize: 20,
      lineHeight: 22,
      fontWeight: '700',
    },
    buttonLabelDisabled: {
      color: theme.colors.onSurfaceVariant,
    },
    value: {
      minWidth: 28,
      textAlign: 'center',
      color: theme.colors.onSurface,
      fontSize: 16,
      lineHeight: 20,
      fontWeight: '700',
    },
  });
