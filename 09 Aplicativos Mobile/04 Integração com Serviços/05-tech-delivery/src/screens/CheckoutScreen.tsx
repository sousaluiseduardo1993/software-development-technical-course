import { useCallback, useEffect, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';
import { AppHeader } from '../components/AppHeader';
import { CustomButton } from '../components/CustomButton';
import { EmptyState } from '../components/EmptyState';
import { FormScrollContainer } from '../components/FormScrollContainer';
import { InputField } from '../components/InputField';
import { LoadingScreen } from './LoadingScreen';
import { ScreenContainer } from '../components/ScreenContainer';
import { SectionCard } from '../components/SectionCard';
import { useCart } from '../context/CartContext';
import { useUser } from '../context/UserContext';
import { createScreenContentStyle, getResponsiveDensity, useAppTheme } from '../theme';
import { useDevice } from '../theme/useDevice';
import { useTabBarAwareBottomPadding } from '../theme/useTabBarAwareBottomPadding';
import type { Address, HomeStackScreenProps } from '../types';
import { formatCurrency } from '../utils/formatCurrency';

type CheckoutErrors = {
  name?: string;
  address?: string;
};

function formatPrimaryAddressForCheckout(address: Address): string {
  return `${address.street}, ${address.number} - ${address.city}, CEP ${address.zipCode}`;
}

export function CheckoutScreen({ navigation }: HomeStackScreenProps<'Checkout'>) {
  const { items, subtotal } = useCart();
  const { isLoading, profile, primaryAddress } = useUser();

  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [prefillApplied, setPrefillApplied] = useState(false);
  const [errors, setErrors] = useState<CheckoutErrors>({});

  const theme = useAppTheme();
  const { width } = useDevice();
  const density = useMemo(() => getResponsiveDensity(theme, width), [theme, width]);
  const tabAwareBottomPadding = useTabBarAwareBottomPadding();
  const styles = useMemo(() => createStyles(theme, width, density, tabAwareBottomPadding), [density, tabAwareBottomPadding, theme, width]);

  useEffect(() => {
    if (isLoading || prefillApplied) {
      return;
    }

    if (name.trim().length === 0) {
      setName(profile.name);
    }

    if (address.trim().length === 0 && primaryAddress) {
      setAddress(formatPrimaryAddressForCheckout(primaryAddress));
    }

    setPrefillApplied(true);
  }, [address, isLoading, name, prefillApplied, primaryAddress, profile.name]);

  const handleNameChange = useCallback(
    (value: string) => {
      setName(value);

      if (errors.name) {
        setErrors((current) => ({ ...current, name: undefined }));
      }
    },
    [errors.name],
  );

  const handleAddressChange = useCallback(
    (value: string) => {
      setAddress(value);

      if (errors.address) {
        setErrors((current) => ({ ...current, address: undefined }));
      }
    },
    [errors.address],
  );

  const validate = useCallback((): boolean => {
    const nextErrors: CheckoutErrors = {};
    const trimmedName = name.trim();
    const trimmedAddress = address.trim();

    if (trimmedName.length < 3) {
      nextErrors.name = 'Digite seu nome completo para continuar.';
    }

    if (trimmedAddress.length < 10) {
      nextErrors.address = 'Digite um endereco completo para entrega.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }, [address, name]);

  const handleContinueToPayment = useCallback(() => {
    if (!validate()) {
      return;
    }

    navigation.navigate('Payment', {
      checkoutData: {
        name: name.trim(),
        address: address.trim(),
      },
    });
  }, [address, name, navigation, validate]);

  if (items.length === 0) {
    return (
      <ScreenContainer>
        <EmptyState
          title="Nenhum item para checkout"
          description="Seu carrinho esta vazio. Adicione produtos para continuar."
          primaryAction={{ label: 'Ir para catalogo', onPress: () => navigation.navigate('List') }}
          secondaryAction={{ label: 'Voltar ao inicio', onPress: () => navigation.navigate('Home'), variant: 'secondary' }}
        />
      </ScreenContainer>
    );
  }

  if (isLoading) {
    return <LoadingScreen message="Carregando dados para checkout..." />;
  }

  return (
    <ScreenContainer>
      <KeyboardAvoidingView style={styles.keyboardContainer} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <FormScrollContainer contentContainerStyle={styles.content}>
          <AppHeader title="Checkout" subtitle="Confirme seus dados de entrega para seguir ao pagamento." />

          <SectionCard style={styles.summaryCard} elevation={theme.elevation.medium}>
            <Text variant="titleMedium" style={styles.summaryTitle}>
              Resumo do pedido
            </Text>
            <Text variant="headlineMedium" style={styles.summaryValue} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85}>
              {formatCurrency(subtotal)}
            </Text>
            <Text style={styles.summaryText}>Na proxima etapa voce escolhe Pix ou Cartao.</Text>
          </SectionCard>

          <SectionCard style={styles.formCard} elevation={theme.elevation.low}>
            <InputField
              label="Nome completo"
              placeholder="Ex: Ana Silva"
              value={name}
              onChangeText={handleNameChange}
              error={errors.name}
              returnKeyType="next"
              blurOnSubmit={false}
            />

            <InputField
              label="Endereco"
              placeholder="Rua, numero, bairro e cidade"
              value={address}
              onChangeText={handleAddressChange}
              error={errors.address}
              multiline
              numberOfLines={3}
              returnKeyType="done"
              blurOnSubmit={false}
              onSubmitEditing={handleContinueToPayment}
            />
          </SectionCard>

          <CustomButton label="Ir para pagamento" onPress={handleContinueToPayment} />
        </FormScrollContainer>
      </KeyboardAvoidingView>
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
    keyboardContainer: {
      flex: 1,
    },
    content: {
      ...createScreenContentStyle(theme, {
        width,
        bottomPadding: tabAwareBottomPadding,
        gap: density.screenContentGap,
      }),
    },
    summaryCard: {
      marginBottom: theme.spacing.sm,
      gap: theme.spacing.xs,
    },
    summaryTitle: {
      color: theme.colors.onSurfaceVariant,
      fontWeight: '600',
      textTransform: 'uppercase',
      fontSize: theme.typography.sectionLabel.fontSize,
      lineHeight: theme.typography.sectionLabel.lineHeight,
      letterSpacing: theme.typography.sectionLabel.letterSpacing,
    },
    summaryValue: {
      color: theme.colors.secondary,
      fontWeight: '800',
    },
    summaryText: {
      color: theme.colors.onSurfaceVariant,
      lineHeight: theme.typography.body.lineHeight - 2,
    },
    formCard: {
      gap: theme.spacing.none,
    },
  });
