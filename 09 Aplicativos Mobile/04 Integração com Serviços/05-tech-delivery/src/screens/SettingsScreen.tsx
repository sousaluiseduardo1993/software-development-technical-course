import { useCallback, useMemo, useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { Snackbar, Text } from 'react-native-paper';
import { AppHeader } from '../components/AppHeader';
import { CustomButton } from '../components/CustomButton';
import { LoadingScreen } from './LoadingScreen';
import { ScreenContainer } from '../components/ScreenContainer';
import { SectionCard } from '../components/SectionCard';
import { useUser } from '../context/UserContext';
import { createScreenContentStyle, getResponsiveDensity, useAppTheme } from '../theme';
import { useDevice } from '../theme/useDevice';
import { useTabBarAwareBottomPadding } from '../theme/useTabBarAwareBottomPadding';

export function SettingsScreen() {
  const { isLoading, simulateSignOut } = useUser();
  const theme = useAppTheme();
  const { width } = useDevice();
  const density = useMemo(() => getResponsiveDensity(theme, width), [theme, width]);
  const tabAwareBottomPadding = useTabBarAwareBottomPadding();
  const styles = useMemo(() => createStyles(theme, width, density, tabAwareBottomPadding), [density, tabAwareBottomPadding, theme, width]);
  const [processingSignOut, setProcessingSignOut] = useState(false);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');

  const showFeedback = useCallback((message: string) => {
    setSnackbarMessage(message);
    setSnackbarVisible(true);
  }, []);

  const handleSignOut = useCallback(async () => {
    if (processingSignOut) {
      return;
    }

    setProcessingSignOut(true);

    try {
      await simulateSignOut();
      showFeedback('Saida simulada concluida. Integracao de auth pronta para evolucao.');
    } catch (error) {
      if (error instanceof Error && error.message.trim().length > 0) {
        showFeedback(error.message);
      } else {
        showFeedback('Nao foi possivel concluir a saida simulada.');
      }
    } finally {
      setProcessingSignOut(false);
    }
  }, [processingSignOut, showFeedback, simulateSignOut]);

  if (isLoading) {
    return <LoadingScreen message="Carregando configuracoes..." />;
  }

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <AppHeader title="Configuracoes" subtitle="Gerencie opcoes da conta e preferencias do aplicativo." />

        <SectionCard elevation={theme.elevation.medium}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Sessao
          </Text>
          <Text style={styles.description}>A opcao abaixo simula o encerramento de sessao neste ambiente de aula.</Text>
          <CustomButton
            label="Sair (simulado)"
            variant="secondary"
            onPress={handleSignOut}
            loading={processingSignOut}
            disabled={processingSignOut}
          />
        </SectionCard>

        <SectionCard elevation={theme.elevation.low}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Preferencias futuras
          </Text>
          <Text style={styles.description}>Em breve: notificacoes, forma de pagamento padrao e preferencias de entrega.</Text>
        </SectionCard>
      </ScrollView>

      <Snackbar visible={snackbarVisible} onDismiss={() => setSnackbarVisible(false)} duration={2400}>
        {snackbarMessage}
      </Snackbar>
    </ScreenContainer>
  );
}

const createStyles = (
  theme: ReturnType<typeof useAppTheme>,
  width: number,
  density: ReturnType<typeof getResponsiveDensity>,
  tabAwareBottomPadding: number,
) =>
  StyleSheet.create({
    content: {
      ...createScreenContentStyle(theme, {
        width,
        gap: density.screenContentGap,
        bottomPadding: tabAwareBottomPadding,
      }),
    },
    sectionTitle: {
      color: theme.colors.onSurface,
      fontWeight: '700',
    },
    description: {
      color: theme.colors.onSurfaceVariant,
      lineHeight: theme.typography.body.lineHeight - 1,
    },
  });
