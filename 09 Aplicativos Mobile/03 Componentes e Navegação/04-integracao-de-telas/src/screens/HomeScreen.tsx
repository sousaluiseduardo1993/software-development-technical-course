import { useMemo } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Text } from 'react-native-paper';
import { AppHeader } from '../components/AppHeader';
import { CustomButton } from '../components/CustomButton';
import { ScreenContainer } from '../components/ScreenContainer';
import { SectionCard } from '../components/SectionCard';
import { useCart } from '../context/CartContext';
import { useAppTheme } from '../theme';
import type { RootScreenProps } from '../types';

export function HomeScreen({ navigation }: RootScreenProps<'Home'>) {
  const { itemCount } = useCart();
  const theme = useAppTheme();
  const { width } = useWindowDimensions();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const stackedHighlights = width < theme.layout.breakpoints.medium;

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.content}>
        <AppHeader
          title="Tech Delivery"
          subtitle="Sua vitrine premium de produtos tecnologicos."
          rightAction={{
            label: itemCount > 0 ? `Carrinho (${itemCount})` : 'Carrinho',
            onPress: () => navigation.navigate('Cart'),
          }}
        />

        <SectionCard style={styles.banner} elevation={2}>
          <Text variant="titleLarge" style={styles.bannerTitle}>
            Semana Tech Prime
          </Text>
          <Text variant="bodyLarge" style={styles.bannerText}>
            Aproveite ofertas em notebooks, smartphones, audio premium e setup gamer.
          </Text>
          <CustomButton label="Explorar Produtos" onPress={() => navigation.navigate('List')} />
        </SectionCard>

        <View style={[styles.highlightsRow, stackedHighlights ? styles.highlightsStacked : null]}>
          <SectionCard style={styles.highlightCard} elevation={1}>
            <Text variant="titleMedium" style={styles.highlightTitle}>
              Frete rapido
            </Text>
            <Text style={styles.highlightText}>Entrega estimada em ate 24h para capitais.</Text>
          </SectionCard>

          <SectionCard style={styles.highlightCard} elevation={1}>
            <Text variant="titleMedium" style={styles.highlightTitle}>
              Curadoria premium
            </Text>
            <Text style={styles.highlightText}>Selecao focada em performance e confiabilidade.</Text>
          </SectionCard>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const createStyles = (theme: ReturnType<typeof useAppTheme>) =>
  StyleSheet.create({
    content: {
      paddingHorizontal: theme.layout.screen.horizontalPadding,
      paddingTop: theme.layout.screen.verticalPadding,
      gap: theme.spacing.lg,
      paddingBottom: theme.spacing.xxxl,
    },
    banner: {
      gap: theme.spacing.lg,
    },
    bannerTitle: {
      color: theme.colors.onSurface,
      fontWeight: '800',
    },
    bannerText: {
      color: theme.colors.onSurfaceVariant,
      lineHeight: 24,
    },
    highlightsRow: {
      flexDirection: 'row',
      gap: theme.spacing.md,
    },
    highlightsStacked: {
      flexDirection: 'column',
    },
    highlightCard: {
      flex: 1,
    },
    highlightTitle: {
      color: theme.colors.onSurface,
      fontWeight: '700',
    },
    highlightText: {
      color: theme.colors.onSurfaceVariant,
      lineHeight: 20,
    },
  });
