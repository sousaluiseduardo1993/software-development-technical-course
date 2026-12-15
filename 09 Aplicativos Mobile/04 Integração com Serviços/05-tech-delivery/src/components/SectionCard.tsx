import { useMemo, type ReactNode } from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { Surface, type SurfaceProps } from 'react-native-paper';
import { getResponsiveDensity, useAppTheme } from '../theme';
import { useDevice } from '../theme/useDevice';

export type SectionCardDensity = 'compact' | 'regular';
export type SectionCardTone = 'default' | 'elevated';
export type SectionCardUsage = 'section' | 'listItem' | 'summary';

type SectionCardProps = Omit<SurfaceProps, 'style'> & {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  compact?: boolean;
  density?: SectionCardDensity;
  tone?: SectionCardTone;
  usage?: SectionCardUsage;
};

export function SectionCard({
  children,
  style,
  compact = false,
  density: cardDensity,
  tone = 'default',
  elevation = 1,
  ...rest
}: SectionCardProps) {
  const theme = useAppTheme();
  const { width } = useDevice();
  const responsiveDensity = useMemo(() => getResponsiveDensity(theme, width), [theme, width]);
  const styles = useMemo(() => createStyles(theme, responsiveDensity), [responsiveDensity, theme]);
  const resolvedDensity: SectionCardDensity = cardDensity ?? (compact ? 'compact' : 'regular');
  const toneStyle = tone === 'elevated' ? styles.elevatedTone : styles.defaultTone;

  return (
    <Surface
      style={[styles.base, toneStyle, resolvedDensity === 'compact' ? styles.compact : styles.regular, style]}
      elevation={elevation}
      {...rest}
    >
      {children}
    </Surface>
  );
}

const createStyles = (theme: ReturnType<typeof useAppTheme>, density: ReturnType<typeof getResponsiveDensity>) =>
  StyleSheet.create({
    base: {
      width: '100%',
      alignSelf: 'stretch',
      minWidth: 0,
      borderRadius: theme.radius.lg,
      borderWidth: 1,
      borderColor: theme.colors.outlineVariant,
      overflow: 'hidden',
      justifyContent: 'flex-start',
    },
    defaultTone: {
      backgroundColor: theme.colors.surface,
    },
    elevatedTone: {
      backgroundColor: theme.colors.elevation.level1,
    },
    compact: {
      padding: density.sectionCardCompactPadding,
      gap: density.sectionCardCompactGap,
    },
    regular: {
      padding: density.sectionCardRegularPadding,
      gap: density.sectionCardRegularGap,
    },
  });
