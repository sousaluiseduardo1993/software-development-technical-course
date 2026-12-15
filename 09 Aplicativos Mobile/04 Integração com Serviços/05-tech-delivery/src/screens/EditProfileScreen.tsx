import { useCallback, useEffect, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { Snackbar } from 'react-native-paper';
import { AppHeader } from '../components/AppHeader';
import { CustomButton } from '../components/CustomButton';
import { FormScrollContainer } from '../components/FormScrollContainer';
import { InputField } from '../components/InputField';
import { LoadingScreen } from './LoadingScreen';
import { ScreenContainer } from '../components/ScreenContainer';
import { useUser } from '../context/UserContext';
import { createScreenContentStyle, getResponsiveDensity, useAppTheme } from '../theme';
import { useDevice } from '../theme/useDevice';
import { useTabBarAwareBottomPadding } from '../theme/useTabBarAwareBottomPadding';
import type { ProfileStackScreenProps } from '../types';

type FormErrors = {
  name?: string;
  email?: string;
};

function isEmailValid(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function EditProfileScreen({ navigation }: ProfileStackScreenProps<'EditProfile'>) {
  const { isLoading, profile, saveProfile } = useUser();
  const theme = useAppTheme();
  const { width } = useDevice();
  const density = useMemo(() => getResponsiveDensity(theme, width), [theme, width]);
  const tabAwareBottomPadding = useTabBarAwareBottomPadding();
  const styles = useMemo(() => createStyles(theme, width, density, tabAwareBottomPadding), [density, tabAwareBottomPadding, theme, width]);

  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');

  useEffect(() => {
    setName(profile.name);
    setEmail(profile.email);
  }, [profile.email, profile.name]);

  const showFeedback = useCallback((message: string) => {
    setSnackbarMessage(message);
    setSnackbarVisible(true);
  }, []);

  const validate = useCallback((): boolean => {
    const nextErrors: FormErrors = {};
    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (normalizedName.length < 3) {
      nextErrors.name = 'Informe ao menos nome e sobrenome.';
    }

    if (!isEmailValid(normalizedEmail)) {
      nextErrors.email = 'Informe um e-mail valido.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }, [email, name]);

  const handleSubmit = useCallback(async () => {
    if (submitting || !validate()) {
      return;
    }

    setSubmitting(true);

    try {
      await saveProfile({
        name: name.trim(),
        email: email.trim().toLowerCase(),
      });

      showFeedback('Perfil atualizado com sucesso.');
    } catch (error) {
      if (error instanceof Error && error.message.trim().length > 0) {
        showFeedback(error.message);
      } else {
        showFeedback('Nao foi possivel salvar seu perfil agora.');
      }
    } finally {
      setSubmitting(false);
    }
  }, [email, name, saveProfile, showFeedback, submitting, validate]);

  if (isLoading) {
    return <LoadingScreen message="Carregando dados de perfil..." />;
  }

  return (
    <ScreenContainer>
      <KeyboardAvoidingView style={styles.keyboardContainer} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <FormScrollContainer contentContainerStyle={styles.content}>
          <AppHeader
            title="Editar perfil"
            subtitle="Atualize seus dados para agilizar as proximas compras."
            rightAction={{
              label: 'Salvar',
              onPress: handleSubmit,
              disabled: submitting,
            }}
          />

          <InputField
            label="Nome completo"
            value={name}
            onChangeText={(value) => {
              setName(value);

              if (errors.name) {
                setErrors((current) => ({ ...current, name: undefined }));
              }
            }}
            placeholder="Ex: Ana Silva"
            returnKeyType="next"
            error={errors.name}
          />

          <InputField
            label="E-mail"
            value={email}
            onChangeText={(value) => {
              setEmail(value);

              if (errors.email) {
                setErrors((current) => ({ ...current, email: undefined }));
              }
            }}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="usuario-13@example.com"
            returnKeyType="done"
            error={errors.email}
            onSubmitEditing={handleSubmit}
          />

          <CustomButton label="Salvar alteracoes" onPress={handleSubmit} loading={submitting} disabled={submitting} />
          <CustomButton label="Voltar" variant="text" onPress={() => navigation.goBack()} disabled={submitting} />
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
