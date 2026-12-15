import { useMemo, type ReactNode } from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { Surface, type SurfaceProps } from 'react-native-paper';
import { useAppTheme } from '../theme';

type SectionCardProps = Omit<SurfaceProps, 'style'> & {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  compact?: boolean;
};

export function SectionCard({ children, style, compact = false, elevation = 1, ...rest }: SectionCardProps) {
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <Surface style={[styles.base, compact ? styles.compact : styles.regular, style]} elevation={elevation} {...rest}>
      {children}
    </Surface>
  );
}

const createStyles = (theme: ReturnType<typeof useAppTheme>) =>
  StyleSheet.create({
    base: {
      borderRadius: theme.radius.lg,
      backgroundColor: theme.colors.surface,
    },
    compact: {
      padding: theme.spacing.md,
      gap: theme.spacing.sm,
    },
    regular: {
      padding: theme.spacing.lg,
      gap: theme.spacing.md,
    },
  });
