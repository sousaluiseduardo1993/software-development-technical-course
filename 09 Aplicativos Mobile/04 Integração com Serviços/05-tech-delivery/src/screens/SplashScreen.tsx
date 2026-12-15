import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { CustomButton } from '../components/CustomButton';
import { ScreenContainer } from '../components/ScreenContainer';
import { SectionCard } from '../components/SectionCard';
import { createCenteredScreenContentStyle, useAppTheme } from '../theme';
import { useDevice } from '../theme/useDevice';
import type { RootScreenProps } from '../types';

export function SplashScreen({ navigation }: RootScreenProps<'Splash'>) {
  const theme = useAppTheme();
  const { width } = useDevice();
  const styles = useMemo(() => createStyles(theme, width), [theme, width]);

  return (
    <ScreenContainer>
      <View style={styles.container}>
        <View style={[styles.glow, styles.glowTop]} />
        <View style={[styles.glow, styles.glowBottom]} />

        <SectionCard style={styles.card} elevation={theme.elevation.medium}>
          <Text variant="headlineMedium" style={styles.title}>
            Bem-vindo
          </Text>
          <Text variant="bodyLarge" style={styles.subtitle}>
            Continue para explorar produtos, montar o carrinho e concluir pedidos.
          </Text>

          <CustomButton label="Entrar" onPress={() => navigation.replace('MainTabs')} />
        </SectionCard>
      </View>
    </ScreenContainer>
  );
}

const createStyles = (theme: ReturnType<typeof useAppTheme>, width: number) =>
  StyleSheet.create({
    container: {
      ...createCenteredScreenContentStyle(theme, width),
    },
    card: {
      gap: theme.spacing.lg,
    },
    title: {
      color: theme.colors.onSurface,
      fontWeight: '800',
      letterSpacing: 0.4,
    },
    subtitle: {
      color: theme.colors.onSurfaceVariant,
      lineHeight: theme.typography.body.lineHeight + theme.spacing.xxs / 2,
    },
    glow: {
      position: 'absolute',
      width: 240,
      height: 240,
      borderRadius: theme.radius.pill,
      opacity: 0.14,
    },
    glowTop: {
      backgroundColor: theme.colors.primary,
      top: -60,
      right: -20,
    },
    glowBottom: {
      backgroundColor: theme.colors.secondary,
      bottom: -80,
      left: -30,
    },
  });
