import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { CustomButton } from '../components/CustomButton';
import { ScreenContainer } from '../components/ScreenContainer';
import { SectionCard } from '../components/SectionCard';
import { createCenteredScreenContentStyle, useAppTheme } from '../theme';
import { useDevice } from '../theme/useDevice';
import type { HomeStackScreenProps } from '../types';

export function ConfirmationScreen({ route, navigation }: HomeStackScreenProps<'Confirmation'>) {
  const theme = useAppTheme();
  const { width } = useDevice();
  const styles = useMemo(() => createStyles(theme, width), [theme, width]);

  return (
    <ScreenContainer>
      <View style={styles.container}>
        <SectionCard style={styles.card} elevation={theme.elevation.medium}>
          <Text style={styles.kicker}>Compra concluida</Text>
          <Text variant="headlineSmall" style={styles.title}>
            Pedido confirmado
          </Text>
          <Text style={styles.description}>Pagamento aprovado e pedido em processamento.</Text>
          <Text style={styles.orderIdLabel}>Pedido #{route.params.orderId}</Text>

          <View style={styles.actions}>
            <CustomButton
              label="Voltar para a home"
              onPress={() =>
                navigation.reset({
                  index: 0,
                  routes: [{ name: 'Home' }],
                })
              }
            />
            <CustomButton label="Explorar catalogo" variant="secondary" onPress={() => navigation.navigate('List')} />
          </View>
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
      gap: theme.spacing.md,
      alignItems: 'center',
    },
    kicker: {
      color: theme.colors.secondary,
      fontSize: theme.typography.sectionLabel.fontSize,
      lineHeight: theme.typography.sectionLabel.lineHeight,
      letterSpacing: theme.typography.sectionLabel.letterSpacing,
      textTransform: 'uppercase',
      fontWeight: theme.typography.sectionLabel.fontWeight,
    },
    title: {
      color: theme.colors.onSurface,
      fontWeight: '800',
      textAlign: 'center',
      lineHeight: theme.typography.title.lineHeight,
    },
    description: {
      color: theme.colors.onSurfaceVariant,
      lineHeight: theme.typography.body.lineHeight - 1,
      textAlign: 'center',
      width: '100%',
    },
    orderIdLabel: {
      color: theme.colors.secondary,
      fontWeight: '700',
      letterSpacing: 0.2,
      borderWidth: 1,
      borderColor: theme.colors.outlineVariant,
      borderRadius: theme.radius.pill,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.xs,
      backgroundColor: theme.colors.elevation.level2,
    },
    actions: {
      gap: theme.spacing.sm,
      width: '100%',
    },
  });
