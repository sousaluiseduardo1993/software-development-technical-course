import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { IconButton, Surface, Text } from 'react-native-paper';
import { getResponsiveDensity, useAppTheme } from '../theme';
import { useDevice } from '../theme/useDevice';

type QuantityStepperProps = {
  value: number;
  onIncrease: () => void;
  onDecrease: () => void;
  canDecrease?: boolean;
};

export function QuantityStepper({ value, onIncrease, onDecrease, canDecrease = true }: QuantityStepperProps) {
  const theme = useAppTheme();
  const { width } = useDevice();
  const density = useMemo(() => getResponsiveDensity(theme, width), [theme, width]);
  const styles = useMemo(() => createStyles(theme, density), [density, theme]);

  return (
    <Surface style={styles.container} elevation={theme.elevation.low}>
      <IconButton
        onPress={onDecrease}
        disabled={!canDecrease}
        style={[
          styles.button,
          !canDecrease && styles.buttonDisabled,
        ]}
        icon="minus"
        size={18}
        mode="contained-tonal"
        iconColor={canDecrease ? theme.colors.onSurface : theme.colors.onSurfaceVariant}
        containerColor={canDecrease ? theme.colors.surfaceVariant : theme.colors.elevation.level2}
        accessibilityRole="button"
        accessibilityLabel="Diminuir quantidade"
      />

      <View style={styles.valueContainer}>
        <Text style={styles.value}>{value}</Text>
      </View>

      <IconButton
        onPress={onIncrease}
        style={styles.button}
        icon="plus"
        size={18}
        mode="contained-tonal"
        iconColor={theme.colors.onSurface}
        containerColor={theme.colors.surfaceVariant}
        accessibilityRole="button"
        accessibilityLabel="Aumentar quantidade"
      />
    </Surface>
  );
}

const createStyles = (theme: ReturnType<typeof useAppTheme>, density: ReturnType<typeof getResponsiveDensity>) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.xs,
      backgroundColor: theme.colors.elevation.level1,
      borderRadius: theme.radius.pill,
      borderWidth: 1,
      borderColor: theme.colors.outlineVariant,
      alignSelf: 'flex-start',
      paddingHorizontal: theme.spacing.xs,
      paddingVertical: theme.spacing.xxs,
      minHeight: theme.touchTargets.min,
    },
    button: {
      width: Math.max(density.quantityButtonSize, theme.touchTargets.min),
      height: Math.max(density.quantityButtonSize, theme.touchTargets.min),
      margin: theme.spacing.none,
    },
    buttonDisabled: {
      opacity: theme.states.disabledOpacity,
    },
    valueContainer: {
      minWidth: 32,
      alignItems: 'center',
      justifyContent: 'center',
    },
    value: {
      textAlign: 'center',
      color: theme.colors.onSurface,
      fontSize: density.quantityValueFontSize,
      lineHeight: density.quantityValueLineHeight,
      fontWeight: '700',
    },
  });
