import { useCallback, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { Snackbar } from 'react-native-paper';
import { AppHeader } from '../components/AppHeader';
import { CustomButton } from '../components/CustomButton';
import { FormScrollContainer } from '../components/FormScrollContainer';
import { InputField } from '../components/InputField';
import { ScreenContainer } from '../components/ScreenContainer';
import { useUser } from '../context/UserContext';
import { createScreenContentStyle, getResponsiveDensity, useAppTheme } from '../theme';
import { useDevice } from '../theme/useDevice';
import { useTabBarAwareBottomPadding } from '../theme/useTabBarAwareBottomPadding';
import type { ProfileStackScreenProps } from '../types';

type AddressFormErrors = {
  street?: string;
  number?: string;
  city?: string;
  zipCode?: string;
};

function sanitizeZipCode(value: string): string {
  return value.replace(/[^0-9]/g, '').slice(0, 8);
}

export function AddAddressScreen({ navigation }: ProfileStackScreenProps<'AddAddress'>) {
  const { addAddress } = useUser();
  const theme = useAppTheme();
  const { width } = useDevice();
  const density = useMemo(() => getResponsiveDensity(theme, width), [theme, width]);
  const tabAwareBottomPadding = useTabBarAwareBottomPadding();
  const styles = useMemo(() => createStyles(theme, width, density, tabAwareBottomPadding), [density, tabAwareBottomPadding, theme, width]);
  const [street, setStreet] = useState('');
  const [number, setNumber] = useState('');
  const [city, setCity] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [errors, setErrors] = useState<AddressFormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');

  const showFeedback = useCallback((message: string) => {
    setSnackbarMessage(message);
    setSnackbarVisible(true);
  }, []);

  const validate = useCallback((): boolean => {
    const nextErrors: AddressFormErrors = {};

    if (street.trim().length < 3) {
      nextErrors.street = 'Digite uma rua valida.';
    }

    if (number.trim().length < 1) {
      nextErrors.number = 'Digite o numero.';
    }

    if (city.trim().length < 2) {
      nextErrors.city = 'Digite a cidade.';
    }

    if (sanitizeZipCode(zipCode).length !== 8) {
      nextErrors.zipCode = 'O CEP precisa ter 8 digitos.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }, [city, number, street, zipCode]);

  const handleSubmit = useCallback(async () => {
    if (submitting || !validate()) {
      return;
    }

    setSubmitting(true);

    try {
      await addAddress({
        street: street.trim(),
        number: number.trim(),
        city: city.trim(),
        zipCode: sanitizeZipCode(zipCode),
      });

      navigation.replace('Address', {
        feedback: 'Endereco adicionado com sucesso.',
      });
    } catch (error) {
      if (error instanceof Error && error.message.trim().length > 0) {
        showFeedback(error.message);
      } else {
        showFeedback('Nao foi possivel salvar o endereco.');
      }
    } finally {
      setSubmitting(false);
    }
  }, [addAddress, city, navigation, number, showFeedback, street, submitting, validate, zipCode]);

  return (
    <ScreenContainer>
      <KeyboardAvoidingView style={styles.keyboardContainer} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <FormScrollContainer contentContainerStyle={styles.content}>
          <AppHeader title="Novo endereco" subtitle="Preencha os dados para salvar seu endereco." />

          <InputField
            label="Rua"
            value={street}
            onChangeText={(value) => {
              setStreet(value);

              if (errors.street) {
                setErrors((current) => ({ ...current, street: undefined }));
              }
            }}
            placeholder="Ex: Rua das Flores"
            error={errors.street}
            returnKeyType="next"
          />

          <InputField
            label="Numero"
            value={number}
            onChangeText={(value) => {
              setNumber(value);

              if (errors.number) {
                setErrors((current) => ({ ...current, number: undefined }));
              }
            }}
            placeholder="Ex: 245"
            error={errors.number}
            keyboardType="number-pad"
            returnKeyType="next"
          />

          <InputField
            label="Cidade"
            value={city}
            onChangeText={(value) => {
              setCity(value);

              if (errors.city) {
                setErrors((current) => ({ ...current, city: undefined }));
              }
            }}
            placeholder="Ex: Sao Paulo"
            error={errors.city}
            returnKeyType="next"
          />

          <InputField
            label="CEP"
            value={zipCode}
            onChangeText={(value) => {
              setZipCode(sanitizeZipCode(value));

              if (errors.zipCode) {
                setErrors((current) => ({ ...current, zipCode: undefined }));
              }
            }}
            placeholder="Apenas numeros"
            error={errors.zipCode}
            keyboardType="number-pad"
            maxLength={8}
            returnKeyType="done"
            onSubmitEditing={handleSubmit}
          />

          <CustomButton label="Salvar endereco" onPress={handleSubmit} loading={submitting} disabled={submitting} />
          <CustomButton label="Cancelar" variant="text" onPress={() => navigation.goBack()} disabled={submitting} />
        </FormScrollContainer>
      </KeyboardAvoidingView>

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
  });
