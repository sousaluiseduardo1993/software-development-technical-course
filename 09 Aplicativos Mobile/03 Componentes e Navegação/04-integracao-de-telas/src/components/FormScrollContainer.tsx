import { useMemo, type ReactNode } from 'react';
import { ScrollView, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { useAppTheme } from '../theme';

type FormScrollContainerProps = {
  children: ReactNode;
  contentContainerStyle?: StyleProp<ViewStyle>;
};

export function FormScrollContainer({ children, contentContainerStyle }: FormScrollContainerProps) {
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <ScrollView
      contentContainerStyle={[styles.content, contentContainerStyle]}
      keyboardShouldPersistTaps="always"
      keyboardDismissMode="on-drag"
    >
      {children}
    </ScrollView>
  );
}

const createStyles = (theme: ReturnType<typeof useAppTheme>) =>
  StyleSheet.create({
    content: {
      flexGrow: 1,
      paddingHorizontal: theme.layout.screen.horizontalPadding,
      paddingTop: theme.layout.screen.verticalPadding,
      paddingBottom: theme.spacing.xxxl,
      gap: theme.spacing.md,
    },
  });
