import { useMemo } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Text } from 'react-native-paper';
import { createCenteredScreenContentStyle, useAppTheme } from '../theme';
import { useDevice } from '../theme/useDevice';
import { CustomButton, type CustomButtonVariant } from './CustomButton';
import { SectionCard } from './SectionCard';

type EmptyStateAction = {
  label: string;
  onPress: () => void;
  variant?: CustomButtonVariant;
};

type EmptyStateProps = {
  title: string;
  description: string;
  primaryAction?: EmptyStateAction;
  secondaryAction?: EmptyStateAction;
  tone?: 'empty' | 'error';
  style?: StyleProp<ViewStyle>;
  usage?: 'screenState';
};

export function EmptyState({
  title,
  description,
  primaryAction,
  secondaryAction,
  tone = 'empty',
  style,
}: EmptyStateProps) {
  const theme = useAppTheme();
  const { width } = useDevice();
  const styles = useMemo(() => createStyles(theme, width), [theme, width]);
  const titleStyle = tone === 'error' ? [styles.title, styles.errorTitle] : styles.title;

  return (
    <View style={[styles.container, style]}>
      <SectionCard elevation={theme.elevation.medium} style={styles.card}>
        <Text variant="titleLarge" style={titleStyle}>
          {title}
        </Text>
        <Text style={styles.description}>{description}</Text>

        {(primaryAction || secondaryAction) && (
          <View style={styles.actions}>
            {primaryAction ? (
              <CustomButton
                label={primaryAction.label}
                onPress={primaryAction.onPress}
                variant={primaryAction.variant ?? 'primary'}
              />
            ) : null}

            {secondaryAction ? (
              <CustomButton
                label={secondaryAction.label}
                onPress={secondaryAction.onPress}
                variant={secondaryAction.variant ?? 'secondary'}
              />
            ) : null}
          </View>
        )}
      </SectionCard>
    </View>
  );
}

const createStyles = (theme: ReturnType<typeof useAppTheme>, width: number) =>
  StyleSheet.create({
    container: {
      ...createCenteredScreenContentStyle(theme, width),
      alignItems: 'center',
    },
    card: {
      width: '100%',
      alignSelf: 'center',
      alignItems: 'center',
      gap: theme.spacing.sm,
      paddingVertical: theme.spacing.xl,
    },
    title: {
      color: theme.colors.onSurface,
      fontWeight: theme.typography.title.fontWeight,
      textAlign: 'center',
      lineHeight: theme.typography.title.lineHeight - theme.spacing.xxs,
    },
    errorTitle: {
      color: theme.colors.error,
    },
    description: {
      color: theme.colors.onSurfaceVariant,
      fontSize: theme.typography.body.fontSize,
      lineHeight: theme.typography.body.lineHeight,
      textAlign: 'center',
      width: '100%',
    },
    actions: {
      gap: theme.spacing.sm,
      marginTop: theme.spacing.sm,
      width: '100%',
    },
  });
