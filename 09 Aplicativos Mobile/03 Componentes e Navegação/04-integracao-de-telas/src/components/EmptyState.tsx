import { useMemo } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Text } from 'react-native-paper';
import { useAppTheme } from '../theme';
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
  const styles = useMemo(() => createStyles(theme), [theme]);
  const titleStyle = tone === 'error' ? styles.errorTitle : styles.title;

  return (
    <View style={[styles.container, style]}>
      <SectionCard elevation={2}>
        <Text variant="headlineSmall" style={titleStyle}>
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

const createStyles = (theme: ReturnType<typeof useAppTheme>) =>
  StyleSheet.create({
    container: {
      flex: 1,
      justifyContent: 'center',
      paddingHorizontal: theme.layout.screen.horizontalPadding,
      paddingVertical: theme.layout.screen.verticalPadding,
    },
    title: {
      color: theme.colors.onSurface,
      fontWeight: theme.typography.title.fontWeight,
    },
    errorTitle: {
      color: theme.colors.error,
      fontWeight: theme.typography.title.fontWeight,
    },
    description: {
      color: theme.colors.onSurfaceVariant,
      fontSize: theme.typography.body.fontSize,
      lineHeight: theme.typography.body.lineHeight,
    },
    actions: {
      gap: theme.spacing.sm,
      marginTop: theme.spacing.sm,
    },
  });
