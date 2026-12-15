import { useMemo, type ReactNode } from 'react';
import { ScrollView, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { createScreenContentStyle, useAppTheme } from '../theme';
import { useDevice } from '../theme/useDevice';

type FormScrollContainerProps = {
  children: ReactNode;
  contentContainerStyle?: StyleProp<ViewStyle>;
};

export function FormScrollContainer({ children, contentContainerStyle }: FormScrollContainerProps) {
  const theme = useAppTheme();
  const { width } = useDevice();
  const styles = useMemo(() => createStyles(theme, width), [theme, width]);

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.content, contentContainerStyle]}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  );
}

const createStyles = (theme: ReturnType<typeof useAppTheme>, width: number) =>
  StyleSheet.create({
    scroll: {
      flex: 1,
      width: '100%',
      alignSelf: 'center',
    },
    content: createScreenContentStyle(theme, {
      width,
      grow: true,
    }),
  });
