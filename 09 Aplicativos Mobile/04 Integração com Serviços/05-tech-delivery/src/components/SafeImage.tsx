import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  View,
  type ImageStyle,
  type ImageResizeMode,
  type ImageSourcePropType,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { getResponsiveImageHeight, useAppTheme } from '../theme';
import { useDevice } from '../theme/useDevice';

export type SafeImageVariant = 'hero' | 'grid' | 'cart' | 'detail';

type SafeImageProps = {
  source?: ImageSourcePropType;
  uri?: string | null;
  style?: StyleProp<ViewStyle>;
  imageStyle?: StyleProp<ImageStyle>;
  resizeMode?: ImageResizeMode;
  variant?: SafeImageVariant;
  showLoader?: boolean;
};

const FALLBACK_IMAGE = require('../../assets/fallback.png');
const QUALITY_BY_VARIANT: Record<SafeImageVariant, string> = {
  hero: '82',
  grid: '78',
  cart: '72',
  detail: '84',
};
const WIDTH_BY_VARIANT: Record<SafeImageVariant, string> = {
  hero: '1080',
  grid: '640',
  cart: '480',
  detail: '1280',
};

function buildImageUri(uri: string, variant: SafeImageVariant): string {
  const cleanUri = uri.trim();

  if (!/^https?:\/\//i.test(cleanUri)) {
    return cleanUri;
  }

  const imageParams = `auto=format&fit=max&w=${WIDTH_BY_VARIANT[variant]}&q=${QUALITY_BY_VARIANT[variant]}`;
  const hasQuery = cleanUri.includes('?');
  return `${cleanUri}${hasQuery ? '&' : '?'}${imageParams}`;
}

export function SafeImage({ source, uri, style, imageStyle, resizeMode, variant = 'grid', showLoader = true }: SafeImageProps) {
  const theme = useAppTheme();
  const { width } = useDevice();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const responsiveHeights = useMemo(
    () => ({
      hero: getResponsiveImageHeight(theme, width, 'hero'),
      grid: getResponsiveImageHeight(theme, width, 'grid'),
      cart: getResponsiveImageHeight(theme, width, 'cart'),
    }),
    [theme, width],
  );
  const variantStyles = useMemo(
    () =>
      ({
        hero: {
          aspectRatio: theme.components.image.heroAspectRatio,
          borderRadius: theme.radius.lg,
          minHeight: responsiveHeights.hero,
        },
        grid: {
          aspectRatio: theme.components.image.cardAspectRatio,
          borderRadius: theme.radius.md,
          minHeight: responsiveHeights.grid,
        },
        cart: {
          aspectRatio: theme.components.image.cartAspectRatio,
          borderRadius: theme.radius.sm,
          minHeight: responsiveHeights.cart,
        },
        detail: { borderRadius: theme.radius.lg },
      }) satisfies Record<SafeImageVariant, ViewStyle>,
    [responsiveHeights.cart, responsiveHeights.grid, responsiveHeights.hero, theme],
  );
  const [error, setError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const isRemoteUri = Boolean(uri?.trim()) && !source;
  const variantContainerStyle = variantStyles[variant];
  const resolvedResizeMode = useMemo<ImageResizeMode>(() => resizeMode ?? 'cover', [resizeMode]);

  const resolvedSource = useMemo(() => {
    if (error) {
      return FALLBACK_IMAGE;
    }

    if (source) {
      return source;
    }

    if (!uri?.trim()) {
      return FALLBACK_IMAGE;
    }

    return { uri: buildImageUri(uri, variant) };
  }, [error, source, uri, variant]);

  return (
    <View style={[styles.container, variantContainerStyle, style]}>
      <Image
        source={resolvedSource}
        style={[styles.image, imageStyle]}
        resizeMode={resolvedResizeMode}
        onLoadStart={() => {
          if (isRemoteUri) {
            setIsLoading(true);
          }
        }}
        onLoadEnd={() => setIsLoading(false)}
        onError={() => {
          setError(true);
          setIsLoading(false);
        }}
      />

      {showLoader && isLoading ? (
        <View style={styles.loaderOverlay}>
          <ActivityIndicator size="small" color={theme.colors.primary} />
        </View>
      ) : null}
    </View>
  );
}

const createStyles = (theme: ReturnType<typeof useAppTheme>) =>
  StyleSheet.create({
    container: {
      width: '100%',
      alignSelf: 'stretch',
      position: 'relative',
      overflow: 'hidden',
      backgroundColor: theme.colors.surfaceVariant,
      borderWidth: 1,
      borderColor: theme.colors.outlineVariant,
    },
    image: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: theme.colors.surfaceVariant,
    },
    loaderOverlay: {
      ...StyleSheet.absoluteFillObject,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.overlays.imageLoader,
    },
  });
