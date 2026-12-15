import { useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Divider, Text } from 'react-native-paper';
import { AppHeader } from '../components/AppHeader';
import { CustomButton } from '../components/CustomButton';
import { LoadingScreen } from './LoadingScreen';
import { ScreenContainer } from '../components/ScreenContainer';
import { SectionCard } from '../components/SectionCard';
import { useUser } from '../context/UserContext';
import { createScreenContentStyle, getResponsiveDensity, useAppTheme } from '../theme';
import { useDevice } from '../theme/useDevice';
import { useTabBarAwareBottomPadding } from '../theme/useTabBarAwareBottomPadding';
import type { ProfileStackScreenProps } from '../types';

function formatPrimaryAddress(addressLine: string | null): string {
  if (!addressLine) {
    return 'Nenhum endereco principal definido.';
  }

  return addressLine;
}

export function ProfileScreen({ navigation }: ProfileStackScreenProps<'Profile'>) {
  const { isLoading, profile, addresses, primaryAddress } = useUser();
  const theme = useAppTheme();
  const { width } = useDevice();
  const density = useMemo(() => getResponsiveDensity(theme, width), [theme, width]);
  const tabAwareBottomPadding = useTabBarAwareBottomPadding();
  const styles = useMemo(() => createStyles(theme, width, density, tabAwareBottomPadding), [density, tabAwareBottomPadding, theme, width]);

  const primaryAddressText = useMemo(() => {
    if (!primaryAddress) {
      return null;
    }

    return `${primaryAddress.street}, ${primaryAddress.number} - ${primaryAddress.city}`;
  }, [primaryAddress]);

  if (isLoading) {
    return <LoadingScreen message="Carregando seu perfil..." />;
  }

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <AppHeader title="Meu perfil" subtitle="Gerencie dados pessoais, enderecos e preferencias." />

        <SectionCard elevation={theme.elevation.medium}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Dados pessoais
          </Text>
          <View style={styles.fieldGroup}>
            <Text style={styles.infoLabel}>Nome</Text>
            <Text style={styles.infoValue}>{profile.name}</Text>
          </View>
          <View style={styles.fieldGroup}>
            <Text style={styles.infoLabel}>E-mail</Text>
            <Text style={styles.infoValue}>{profile.email}</Text>
          </View>
          <CustomButton label="Editar perfil" onPress={() => navigation.navigate('EditProfile')} />
        </SectionCard>

        <SectionCard elevation={theme.elevation.low}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Enderecos
          </Text>
          <View style={styles.fieldGroup}>
            <Text style={styles.infoLabel}>Endereco principal</Text>
            <Text style={styles.infoValue}>{formatPrimaryAddress(primaryAddressText)}</Text>
          </View>
          <Divider style={styles.divider} />
          <View style={styles.addressSummary}>
            <Text style={styles.infoLabel}>Total cadastrado</Text>
            <Text style={styles.infoValue}>{addresses.length}</Text>
          </View>
          <CustomButton label="Gerenciar enderecos" variant="secondary" onPress={() => navigation.navigate('Address')} />
        </SectionCard>

        <SectionCard elevation={theme.elevation.low}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Conta e preferencias
          </Text>
          <Text style={styles.infoValue}>Acesse configuracoes gerais, recursos futuros e opcoes de sessao.</Text>
          <CustomButton label="Abrir configuracoes" variant="text" onPress={() => navigation.navigate('Settings')} />
        </SectionCard>
      </ScrollView>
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
    fieldGroup: {
      gap: theme.spacing.xxs,
    },
    infoLabel: {
      color: theme.colors.onSurfaceVariant,
      fontSize: theme.typography.sectionLabel.fontSize,
      lineHeight: theme.typography.sectionLabel.lineHeight,
      letterSpacing: theme.typography.sectionLabel.letterSpacing,
      fontWeight: theme.typography.sectionLabel.fontWeight,
      textTransform: 'uppercase',
    },
    infoValue: {
      color: theme.colors.onSurface,
      lineHeight: theme.typography.body.lineHeight,
      fontWeight: '700',
    },
    divider: {
      backgroundColor: theme.colors.outline,
    },
    addressSummary: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
  });
