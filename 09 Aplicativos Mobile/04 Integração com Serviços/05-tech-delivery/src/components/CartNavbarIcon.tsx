import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Badge, IconButton } from 'react-native-paper';
import { useAppTheme } from '../theme';

type CartNavbarIconProps = {
  itemCount: number;
  onPress: () => void;
};

function getBadgeLabel(itemCount: number): string {
  if (itemCount > 99) {
    return '99+';
  }

  return String(itemCount);
}

export function CartNavbarIcon({ itemCount, onPress }: CartNavbarIconProps) {
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View style={styles.container}>
      <IconButton
        accessibilityLabel="Abrir itens selecionados"
        accessibilityRole="button"
        onPress={onPress}
        icon="cart-outline"
        size={22}
        iconColor={theme.colors.onSurface}
        style={styles.button}
      />

      {itemCount > 0 ? <Badge style={styles.badge}>{getBadgeLabel(itemCount)}</Badge> : null}
    </View>
  );
}

const createStyles = (theme: ReturnType<typeof useAppTheme>) =>
  StyleSheet.create({
    container: {
      width: theme.components.touch.minTarget,
      height: theme.components.touch.minTarget,
      marginRight: theme.spacing.md,
      alignItems: 'center',
      justifyContent: 'center',
    },
    button: {
      margin: theme.spacing.none,
      width: theme.components.touch.minTarget,
      height: theme.components.touch.minTarget,
      borderRadius: theme.radius.pill,
    },
    badge: {
      position: 'absolute',
      top: -4,
      right: -6,
      minWidth: 19,
      height: 19,
      fontSize: theme.typography.pillLabel.fontSize - 1,
      lineHeight: theme.typography.pillLabel.lineHeight + 2,
      backgroundColor: theme.colors.primary,
      color: theme.colors.onPrimary,
    },
  });
