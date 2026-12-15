import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { CustomButton } from '../components/CustomButton';
import { ScreenContainer } from '../components/ScreenContainer';
import { SectionCard } from '../components/SectionCard';
import { useAppTheme } from '../theme';
import type { RootScreenProps } from '../types';

export function SplashScreen({ navigation }: RootScreenProps<'Splash'>) {
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <ScreenContainer>
      <View style={styles.container}>
        <View style={[styles.glow, styles.glowTop]} />
        <View style={[styles.glow, styles.glowBottom]} />

        <SectionCard style={styles.card} elevation={3}>
          <Text variant="displaySmall" style={styles.title}>
            Tech Delivery
          </Text>
          <Text variant="bodyLarge" style={styles.subtitle}>
            Marketplace premium para comprar tecnologia com agilidade.
          </Text>

          <CustomButton label="Entrar" onPress={() => navigation.replace('Home')} />
        </SectionCard>
      </View>
    </ScreenContainer>
  );
}

const createStyles = (theme: ReturnType<typeof useAppTheme>) =>
  StyleSheet.create({
    container: {
      flex: 1,
      justifyContent: 'center',
      paddingHorizontal: theme.layout.screen.horizontalPadding + theme.spacing.sm,
      paddingVertical: theme.layout.screen.verticalPadding + theme.spacing.sm,
    },
    card: {
      gap: theme.spacing.xl,
    },
    title: {
      color: theme.colors.onSurface,
      fontWeight: '800',
      letterSpacing: 0.4,
    },
    subtitle: {
      color: theme.colors.onSurfaceVariant,
      lineHeight: 24,
    },
    glow: {
      position: 'absolute',
      width: 240,
      height: 240,
      borderRadius: 999,
      opacity: 0.18,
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
