import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Surface, Text } from 'react-native-paper';
import { useAppTheme } from '../theme';
import type { HeaderAction } from '../types';

type AppHeaderProps = {
  title: string;
  subtitle?: string;
  rightAction?: HeaderAction;
};

export function AppHeader({ title, subtitle, rightAction }: AppHeaderProps) {
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <Surface style={styles.container} elevation={1}>
      <View style={styles.content}>
        <View style={styles.textGroup}>
          <Text variant="headlineSmall" style={styles.title}>
            {title}
          </Text>
          {subtitle ? (
            <Text variant="bodyMedium" style={styles.subtitle}>
              {subtitle}
            </Text>
          ) : null}
        </View>

        {rightAction ? (
          <Button
            mode={rightAction.mode ?? 'text'}
            onPress={rightAction.onPress}
            disabled={rightAction.disabled}
            compact
          >
            {rightAction.label}
          </Button>
        ) : null}
      </View>
    </Surface>
  );
}

const createStyles = (theme: ReturnType<typeof useAppTheme>) =>
  StyleSheet.create({
    container: {
      borderRadius: theme.radius.lg,
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
      backgroundColor: theme.colors.surface,
    },
    content: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: theme.spacing.md,
    },
    textGroup: {
      flex: 1,
      gap: theme.spacing.xs,
    },
    title: {
      color: theme.colors.onSurface,
      fontWeight: '700',
    },
    subtitle: {
      color: theme.colors.onSurfaceVariant,
      fontSize: theme.typography.body.fontSize,
      lineHeight: theme.typography.body.lineHeight,
    },
  });
