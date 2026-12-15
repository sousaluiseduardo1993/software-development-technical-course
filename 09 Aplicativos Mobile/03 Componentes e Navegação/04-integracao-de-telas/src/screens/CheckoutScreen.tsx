import { useCallback, useMemo, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';
import { AppHeader } from '../components/AppHeader';
import { CustomButton } from '../components/CustomButton';
import { EmptyState } from '../components/EmptyState';
import { FormScrollContainer } from '../components/FormScrollContainer';
import { InputField } from '../components/InputField';
import { ScreenContainer } from '../components/ScreenContainer';
import { SectionCard } from '../components/SectionCard';
import { useCart } from '../context/CartContext';
import { useAppTheme } from '../theme';
import type { RootScreenProps } from '../types';
import { formatCurrency } from '../utils/formatCurrency';
import { normalizeProduct } from '../utils/normalizeProduct';

type CheckoutErrors = {
  name?: string;
  address?: string;
  card?: string;
};

function formatCardNumber(value: string): string {
  const digitsOnly = value.replace(/\D/g, '').slice(0, 16);
  const groups = digitsOnly.match(/.{1,4}/g);
  return groups ? groups.join(' ') : '';
}

export function CheckoutScreen({ navigation }: RootScreenProps<'Checkout'>) {
  const { items, subtotal, clearCart } = useCart();

  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [card, setCard] = useState('');
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const normalizedItems = useMemo(
    () =>
      items.map((item) => ({
        ...item,
        product: normalizeProduct(item.product),
        quantity: item.quantity > 0 ? item.quantity : 1,
      })),
    [items],
  );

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

  const handleCardChange = useCallback(
    (value: string) => {
      setCard(formatCardNumber(value));
      if (errors.card) {
        setErrors((current) => ({ ...current, card: undefined }));
      }
    },
    [errors.card],
  );

  if (normalizedItems.length === 0) {
    return (
      <ScreenContainer>
        <EmptyState
          title="Nenhum item para checkout"
          description="Adicione produtos no carrinho antes de confirmar o pedido."
          primaryAction={{ label: 'Ir para catalogo', onPress: () => navigation.navigate('List') }}
          secondaryAction={{ label: 'Voltar ao inicio', onPress: () => navigation.navigate('Home'), variant: 'secondary' }}
        />
      </ScreenContainer>
    );
  }

  const validate = (): boolean => {
    const nextErrors: CheckoutErrors = {};
    const trimmedName = name.trim();
    const trimmedAddress = address.trim();
    const cardDigits = card.replace(/\D/g, '');

    if (!trimmedName || trimmedName.length < 3) {
      nextErrors.name = 'Informe pelo menos nome e sobrenome.';
    }

    if (!trimmedAddress || trimmedAddress.length < 10) {
      nextErrors.address = 'Informe um endereco completo para entrega.';
    }

    if (!cardDigits || cardDigits.length < 13) {
      nextErrors.card = 'Informe um cartao valido com no minimo 13 digitos.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const submitOrder = () => {
    setSubmitting(true);

    setTimeout(() => {
      clearCart();
      setSubmitting(false);
      navigation.reset({
        index: 0,
        routes: [{ name: 'Confirmation' }],
      });
    }, 700);
  };

  const handleConfirmOrder = () => {
    if (!validate()) {
      Alert.alert('Dados invalidos', 'Revise os campos obrigatorios para continuar.');
      return;
    }

    Alert.alert('Confirmar pedido', 'Deseja finalizar a compra agora?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Confirmar',
        onPress: submitOrder,
      },
    ]);
  };

  return (
    <ScreenContainer>
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <FormScrollContainer contentContainerStyle={styles.content}>
          <AppHeader
            title="Checkout"
            subtitle="Preencha os dados para concluir o pedido."
            rightAction={{
              label: 'Carrinho',
              onPress: () => navigation.navigate('Cart'),
            }}
          />

          <SectionCard style={styles.summaryCard} elevation={1}>
            <Text variant="titleMedium" style={styles.summaryTitle}>
              Total do pedido
            </Text>
            <Text variant="headlineMedium" style={styles.summaryValue}>
              {formatCurrency(subtotal)}
            </Text>
            <Text style={styles.summaryText}>Pagamento e entrega simulados nesta fase.</Text>
          </SectionCard>

          <InputField
            label="Nome completo"
            placeholder="Digite seu nome"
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
            returnKeyType="next"
            blurOnSubmit={false}
          />

          <InputField
            label="Cartao"
            placeholder="0000 0000 0000 0000"
            value={card}
            onChangeText={handleCardChange}
            keyboardType="number-pad"
            maxLength={19}
            error={errors.card}
            returnKeyType="done"
            blurOnSubmit={false}
            onSubmitEditing={handleConfirmOrder}
          />

          <CustomButton
            label="Confirmar Pedido"
            onPress={handleConfirmOrder}
            loading={submitting}
            disabled={submitting}
          />
        </FormScrollContainer>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const createStyles = (theme: ReturnType<typeof useAppTheme>) =>
  StyleSheet.create({
    keyboardContainer: {
      flex: 1,
    },
    content: {
      paddingBottom: theme.spacing.xxxl + theme.spacing.sm,
    },
    summaryCard: {
      marginBottom: theme.spacing.xs,
    },
    summaryTitle: {
      color: theme.colors.onSurfaceVariant,
      fontWeight: '700',
    },
    summaryValue: {
      color: theme.colors.secondary,
      fontWeight: '800',
    },
    summaryText: {
      color: theme.colors.onSurfaceVariant,
      lineHeight: 20,
    },
  });
