import { useMemo, useState } from 'react';
import { StyleSheet, View, type KeyboardTypeOptions } from 'react-native';
import { HelperText, TextInput } from 'react-native-paper';
import { getResponsiveDensity, useAppTheme } from '../theme';
import { useDevice } from '../theme/useDevice';

type InputFieldProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  keyboardType?: KeyboardTypeOptions;
  secureTextEntry?: boolean;
  multiline?: boolean;
  numberOfLines?: number;
  error?: string;
  maxLength?: number;
  returnKeyType?: 'done' | 'go' | 'next' | 'search' | 'send';
  onSubmitEditing?: () => void;
  blurOnSubmit?: boolean;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  autoCorrect?: boolean;
  disabled?: boolean;
  usage?: 'formField';
};

export function InputField({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  secureTextEntry,
  multiline,
  numberOfLines,
  error,
  maxLength,
  returnKeyType,
  onSubmitEditing,
  blurOnSubmit,
  autoCapitalize,
  autoCorrect,
  disabled = false,
}: InputFieldProps) {
  const theme = useAppTheme();
  const { width } = useDevice();
  const density = useMemo(() => getResponsiveDensity(theme, width), [theme, width]);
  const styles = useMemo(() => createStyles(theme, density), [density, theme]);
  const [focused, setFocused] = useState(false);
  const hasError = Boolean(error);
  const outlineColor = hasError ? theme.colors.error : focused ? theme.colors.primary : theme.colors.outline;

  return (
    <View style={styles.container}>
      <TextInput
        mode="outlined"
        label={label}
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        secureTextEntry={secureTextEntry}
        multiline={multiline}
        numberOfLines={numberOfLines}
        error={hasError}
        maxLength={maxLength}
        outlineStyle={styles.outline}
        disabled={disabled}
        style={[styles.input, multiline ? styles.multilineInput : null, disabled ? styles.inputDisabled : null]}
        contentStyle={[styles.inputContent, multiline ? styles.multilineContent : null]}
        activeOutlineColor={theme.colors.primary}
        outlineColor={outlineColor}
        selectionColor={theme.colors.primary}
        returnKeyType={returnKeyType}
        onSubmitEditing={onSubmitEditing}
        blurOnSubmit={blurOnSubmit}
        autoCapitalize={autoCapitalize}
        autoCorrect={autoCorrect}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
      {hasError ? (
        <HelperText type="error" visible style={styles.helperText}>
          {error}
        </HelperText>
      ) : null}
    </View>
  );
}

const createStyles = (theme: ReturnType<typeof useAppTheme>, density: ReturnType<typeof getResponsiveDensity>) =>
  StyleSheet.create({
    container: {
      marginBottom: theme.spacing.sm,
      minHeight: theme.touchTargets.min,
    },
    input: {
      backgroundColor: theme.colors.surface,
      minHeight: density.inputMinHeight,
      fontSize: density.inputFontSize,
      lineHeight: density.inputLineHeight,
    },
    inputDisabled: {
      opacity: theme.states.disabledOpacity,
    },
    inputContent: {
      paddingHorizontal: density.inputPaddingHorizontal,
      paddingVertical: density.inputPaddingVertical,
      fontSize: density.inputFontSize,
      lineHeight: density.inputLineHeight,
    },
    multilineInput: {
      minHeight: density.inputMinHeight + density.inputMultilinePaddingVertical,
    },
    multilineContent: {
      paddingVertical: density.inputMultilinePaddingVertical,
    },
    outline: {
      borderRadius: theme.radius.md,
      borderWidth: 1,
    },
    helperText: {
      marginTop: theme.spacing.xxs,
      paddingHorizontal: theme.spacing.xs,
      paddingVertical: theme.spacing.none,
      fontSize: theme.typography.helper.fontSize,
      lineHeight: theme.typography.helper.lineHeight,
    },
  });
