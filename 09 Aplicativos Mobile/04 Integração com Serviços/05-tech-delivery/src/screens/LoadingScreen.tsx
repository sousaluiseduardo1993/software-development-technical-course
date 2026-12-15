import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { ActivityIndicator, Text } from 'react-native-paper';
import { ScreenContainer } from '../components/ScreenContainer';
import { SectionCard } from '../components/SectionCard';
import { createCenteredScreenContentStyle, createScreenContentStyle, useAppTheme } from '../theme';
import { useDevice } from '../theme/useDevice';

type LoadingScreenProps = {
  message?: string;
  overlay?: boolean;
};

export function LoadingScreen({ message = 'Processando sua solicitacao...', overlay = false }: LoadingScreenProps) {
  const theme = useAppTheme();
  const { width } = useDevice();
  const styles = useMemo(() => createStyles(theme, width), [theme, width]);

  const content = (
    <SectionCard style={styles.card} elevation={theme.elevation.medium}>
      <ActivityIndicator animating size="large" />
      <Text style={styles.message}>{message}</Text>
    </SectionCard>
  );

  if (overlay) {
    return (
      <View style={styles.overlay}>
        <View style={styles.overlayContent}>{content}</View>
      </View>
    );
  }

  return (
    <ScreenContainer>
      <View style={styles.container}>{content}</View>
    </ScreenContainer>
  );
}

const createStyles = (theme: ReturnType<typeof useAppTheme>, width: number) =>
  StyleSheet.create({
    container: {
      ...createCenteredScreenContentStyle(theme, width),
    },
    card: {
      alignItems: 'center',
      gap: theme.spacing.md,
      width: '100%',
      alignSelf: 'center',
    },
    message: {
      color: theme.colors.onSurfaceVariant,
      textAlign: 'center',
      lineHeight: theme.typography.body.lineHeight,
    },
    overlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: theme.overlays.scrim,
      justifyContent: 'center',
      paddingHorizontal: theme.spacing.regular,
      paddingVertical: theme.spacing.compact,
    },
    overlayContent: {
      ...createScreenContentStyle(theme, { width, topPadding: 0, bottomPadding: 0 }),
      paddingHorizontal: theme.spacing.none,
    },
  });
