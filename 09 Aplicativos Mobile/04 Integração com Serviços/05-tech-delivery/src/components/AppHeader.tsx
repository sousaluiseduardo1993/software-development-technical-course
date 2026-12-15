import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Surface, Text } from 'react-native-paper';
import { getResponsiveDensity, shouldStackHorizontalLayout, useAppTheme } from '../theme';
import { useDevice } from '../theme/useDevice';
import type { HeaderAction } from '../types';
import { CustomButton } from './CustomButton';

type AppHeaderProps = {
  title: string;
  subtitle?: string;
  rightAction?: HeaderAction;
  rightActions?: HeaderAction[];
  usage?: 'screenHeader';
};

function mapHeaderActionToButtonVariant(action: HeaderAction): 'primary' | 'secondary' | 'text' {
  if (action.mode === 'contained') {
    return 'primary';
  }

  if (action.mode === 'contained-tonal') {
    return 'secondary';
  }

  return 'text';
}

export function AppHeader({ title, subtitle, rightAction, rightActions }: AppHeaderProps) {
  const theme = useAppTheme();
  const { width } = useDevice();
  const density = useMemo(() => getResponsiveDensity(theme, width), [theme, width]);
  const stackActionsBelow = useMemo(() => shouldStackHorizontalLayout(theme, width), [theme, width]);
  const styles = useMemo(() => createStyles(theme, density, stackActionsBelow), [density, stackActionsBelow, theme]);

  const actions = useMemo(() => {
    if (rightActions && rightActions.length > 0) {
      return rightActions;
    }

    if (rightAction) {
      return [rightAction];
    }

    return [];
  }, [rightAction, rightActions]);

  return (
    <Surface style={styles.container} elevation={theme.elevation.low}>
      <View style={[styles.content, stackActionsBelow ? styles.contentStacked : null]}>
        <View style={styles.textGroup}>
          <Text variant="titleLarge" style={styles.title} numberOfLines={2} ellipsizeMode="tail">
            {title}
          </Text>
          {subtitle ? (
            <Text variant="bodyMedium" style={styles.subtitle} numberOfLines={2} ellipsizeMode="tail">
              {subtitle}
            </Text>
          ) : null}
        </View>

        {actions.length > 0 ? (
          <View style={[styles.actions, stackActionsBelow ? styles.actionsStacked : null]}>
            {actions.map((action, index) => (
              <CustomButton
                key={`${action.label}-${index}`}
                label={action.label}
                onPress={action.onPress}
                disabled={action.disabled}
                variant={mapHeaderActionToButtonVariant(action)}
                size="compact"
                style={[styles.actionButton, stackActionsBelow ? styles.actionButtonStacked : null]}
              />
            ))}
          </View>
        ) : null}
      </View>
    </Surface>
  );
}

const createStyles = (
  theme: ReturnType<typeof useAppTheme>,
  density: ReturnType<typeof getResponsiveDensity>,
  stackActionsBelow: boolean,
) =>
  StyleSheet.create({
    container: {
      width: '100%',
      alignSelf: 'center',
      borderRadius: theme.radius.lg,
      paddingHorizontal: density.appHeaderHorizontalPadding,
      paddingVertical: density.appHeaderVerticalPadding,
      backgroundColor: theme.colors.elevation.level1,
      borderWidth: 1,
      borderColor: theme.colors.outlineVariant,
    },
    content: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: theme.spacing.sm,
    },
    contentStacked: {
      flexDirection: 'column',
      alignItems: 'stretch',
    },
    textGroup: {
      flex: 1,
      minWidth: 0,
      gap: theme.spacing.xxs,
    },
    title: {
      color: theme.colors.onSurface,
      fontSize: density.appHeaderTitleFontSize,
      lineHeight: density.appHeaderTitleLineHeight,
      fontWeight: theme.typography.title.fontWeight,
      letterSpacing: 0.1,
      flexShrink: 1,
    },
    subtitle: {
      color: theme.colors.onSurfaceVariant,
      fontSize: density.appHeaderSubtitleFontSize,
      lineHeight: density.appHeaderSubtitleLineHeight,
      flexShrink: 1,
    },
    actions: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: theme.spacing.xs,
      flexWrap: 'wrap',
      justifyContent: 'flex-end',
      maxWidth: stackActionsBelow ? '100%' : '46%',
      flexShrink: 0,
    },
    actionsStacked: {
      width: '100%',
      justifyContent: 'flex-start',
      maxWidth: '100%',
    },
    actionButton: {
      margin: theme.spacing.none,
    },
    actionButtonStacked: {
      alignSelf: 'stretch',
    },
  });
