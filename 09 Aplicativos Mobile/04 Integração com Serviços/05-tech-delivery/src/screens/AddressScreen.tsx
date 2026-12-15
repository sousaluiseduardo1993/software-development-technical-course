import { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, StyleSheet, View, type ListRenderItem } from 'react-native';
import { Badge, Snackbar, Text } from 'react-native-paper';
import { AppHeader } from '../components/AppHeader';
import { CustomButton } from '../components/CustomButton';
import { EmptyState } from '../components/EmptyState';
import { LoadingScreen } from './LoadingScreen';
import { ScreenContainer } from '../components/ScreenContainer';
import { SectionCard } from '../components/SectionCard';
import { useUser } from '../context/UserContext';
import { createScreenContentStyle, getResponsiveDensity, useAppTheme } from '../theme';
import { useDevice } from '../theme/useDevice';
import { useTabBarAwareBottomPadding } from '../theme/useTabBarAwareBottomPadding';
import type { Address, ProfileStackScreenProps } from '../types';

export function AddressScreen({ navigation, route }: ProfileStackScreenProps<'Address'>) {
  const { isLoading, addresses, setPrimaryAddress } = useUser();
  const theme = useAppTheme();
  const { width } = useDevice();
  const density = useMemo(() => getResponsiveDensity(theme, width), [theme, width]);
  const tabAwareBottomPadding = useTabBarAwareBottomPadding();
  const styles = useMemo(() => createStyles(theme, width, density, tabAwareBottomPadding), [density, tabAwareBottomPadding, theme, width]);
  const [updatingAddressId, setUpdatingAddressId] = useState<string | null>(null);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');

  const showFeedback = useCallback((message: string) => {
    setSnackbarMessage(message);
    setSnackbarVisible(true);
  }, []);

  useEffect(() => {
    if (!route.params?.feedback) {
      return;
    }

    showFeedback(route.params.feedback);
    navigation.setParams({ feedback: undefined });
  }, [navigation, route.params?.feedback, showFeedback]);

  const handleSetPrimary = useCallback(
    async (addressId: string) => {
      if (updatingAddressId) {
        return;
      }

      setUpdatingAddressId(addressId);

      try {
        await setPrimaryAddress(addressId);
        showFeedback('Endereco principal atualizado.');
      } catch (error) {
        if (error instanceof Error && error.message.trim().length > 0) {
          showFeedback(error.message);
        } else {
          showFeedback('Nao foi possivel definir endereco principal.');
        }
      } finally {
        setUpdatingAddressId(null);
      }
    },
    [setPrimaryAddress, showFeedback, updatingAddressId],
  );

  const renderItem = useCallback<ListRenderItem<Address>>(
    ({ item }) => (
      <SectionCard style={styles.card} elevation={theme.elevation.low}>
        <View style={styles.titleRow}>
          <Text variant="titleMedium" style={styles.addressTitle} numberOfLines={2} ellipsizeMode="tail">
            {item.street}, {item.number}
          </Text>
          {item.isPrimary ? <Badge style={styles.primaryBadge}>Principal</Badge> : null}
        </View>
        <Text style={styles.addressSubtitle} numberOfLines={1} ellipsizeMode="tail">
          {item.city}
        </Text>
        <Text style={styles.addressSubtitle} numberOfLines={1} ellipsizeMode="tail">
          CEP {item.zipCode}
        </Text>

        <CustomButton
          label={item.isPrimary ? 'Endereco principal' : 'Definir como principal'}
          variant={item.isPrimary ? 'text' : 'primary'}
          onPress={() => handleSetPrimary(item.id)}
          disabled={Boolean(updatingAddressId) || item.isPrimary}
          loading={updatingAddressId === item.id}
        />
      </SectionCard>
    ),
    [handleSetPrimary, styles, theme.elevation.low, updatingAddressId],
  );

  if (isLoading) {
    return <LoadingScreen message="Carregando seus enderecos..." />;
  }

  if (addresses.length === 0) {
    return (
      <ScreenContainer>
        <EmptyState
          title="Nenhum endereco cadastrado"
          description="Adicione um endereco para facilitar seu checkout."
          primaryAction={{
            label: 'Adicionar endereco',
            onPress: () => navigation.navigate('AddAddress'),
          }}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <FlatList
        data={addresses}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.headerArea}>
            <AppHeader
              title="Meus enderecos"
              subtitle="Defina o endereco principal para usar no checkout."
              rightAction={{
                label: 'Novo',
                onPress: () => navigation.navigate('AddAddress'),
              }}
            />
          </View>
        }
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />

      <Snackbar visible={snackbarVisible} onDismiss={() => setSnackbarVisible(false)} duration={2200}>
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
        grow: true,
        bottomPadding: tabAwareBottomPadding,
      }),
    },
    headerArea: {
      marginBottom: theme.spacing.lg,
    },
    separator: {
      height: theme.spacing.md,
    },
    card: {
      gap: density.sectionCardRegularGap,
    },
    titleRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: theme.spacing.sm,
    },
    addressTitle: {
      color: theme.colors.onSurface,
      fontWeight: '700',
      flex: 1,
    },
    addressSubtitle: {
      color: theme.colors.onSurfaceVariant,
      lineHeight: theme.typography.body.lineHeight - 2,
    },
    primaryBadge: {
      color: theme.colors.onSecondary,
      fontWeight: theme.typography.pillLabel.fontWeight,
      fontSize: theme.typography.pillLabel.fontSize,
      lineHeight: theme.typography.pillLabel.lineHeight,
      backgroundColor: theme.colors.secondary,
      borderRadius: theme.radius.pill,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: theme.spacing.xxs,
    },
  });
