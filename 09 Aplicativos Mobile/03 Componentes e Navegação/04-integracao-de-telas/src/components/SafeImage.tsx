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
import { useAppTheme } from '../theme';

export type SafeImageVariant = 'card' | 'hero' | 'cart';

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
  card: '78',
  hero: '82',
  cart: '72',
};
const WIDTH_BY_VARIANT: Record<SafeImageVariant, string> = {
  card: '640',
  hero: '1080',
  cart: '480',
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

export function SafeImage({
  source,
  uri,
  style,
  imageStyle,
  resizeMode = 'contain',
  variant = 'card',
  showLoader = true,
}: SafeImageProps) {
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const variantStyles = useMemo(
    () =>
      ({
        card: { height: theme.components.image.cardHeight },
        hero: { height: theme.components.image.heroMinHeight },
        cart: { height: theme.components.image.cartHeight },
      }) satisfies Record<SafeImageVariant, ViewStyle>,
    [theme],
  );
  const [error, setError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const isRemoteUri = Boolean(uri?.trim()) && !source;
  const variantContainerStyle = variantStyles[variant];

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
        resizeMode={resizeMode}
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
      borderRadius: theme.radius.md,
      overflow: 'hidden',
      backgroundColor: theme.colors.surfaceVariant,
    },
    image: {
      width: '100%',
      height: '100%',
      backgroundColor: theme.colors.surfaceVariant,
    },
    loaderOverlay: {
      ...StyleSheet.absoluteFillObject,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'rgba(0, 0, 0, 0.12)',
    },
  });
