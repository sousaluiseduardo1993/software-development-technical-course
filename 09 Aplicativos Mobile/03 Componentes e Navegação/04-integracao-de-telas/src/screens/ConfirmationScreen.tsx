import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { CustomButton } from '../components/CustomButton';
import { ScreenContainer } from '../components/ScreenContainer';
import { SectionCard } from '../components/SectionCard';
import { useAppTheme } from '../theme';
import type { RootScreenProps } from '../types';

export function ConfirmationScreen({ navigation }: RootScreenProps<'Confirmation'>) {
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <ScreenContainer>
      <View style={styles.container}>
        <SectionCard style={styles.card} elevation={2}>
          <Text variant="headlineSmall" style={styles.title}>
            Pedido confirmado
          </Text>
          <Text style={styles.description}>
            Recebemos seu pedido com sucesso. Obrigado por comprar com a Tech Delivery.
          </Text>

          <View style={styles.actions}>
            <CustomButton
              label="Voltar ao inicio"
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

const createStyles = (theme: ReturnType<typeof useAppTheme>) =>
  StyleSheet.create({
    container: {
      flex: 1,
      justifyContent: 'center',
      paddingHorizontal: theme.layout.screen.horizontalPadding,
      paddingVertical: theme.layout.screen.verticalPadding,
    },
    card: {
      gap: theme.spacing.lg,
    },
    title: {
      color: theme.colors.onSurface,
      fontWeight: '800',
    },
    description: {
      color: theme.colors.onSurfaceVariant,
      lineHeight: 22,
    },
    actions: {
      gap: theme.spacing.sm,
    },
  });
