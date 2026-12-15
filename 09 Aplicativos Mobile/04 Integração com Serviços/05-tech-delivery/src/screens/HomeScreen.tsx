import { useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { CustomButton } from '../components/CustomButton';
import { SafeImage } from '../components/SafeImage';
import { ScreenContainer } from '../components/ScreenContainer';
import { SectionCard } from '../components/SectionCard';
import { createScreenContentStyle, getResponsiveDensity, getResponsiveImageHeight, shouldStackHorizontalLayout, useAppTheme } from '../theme';
import { useDevice } from '../theme/useDevice';
import { useTabBarAwareBottomPadding } from '../theme/useTabBarAwareBottomPadding';
import type { HomeStackScreenProps } from '../types';

const CAPA_IMAGE = require('../../assets/home/capa.png');
const FRETE_IMAGE = require('../../assets/home/frete.png');
const CURADORIA_IMAGE = require('../../assets/home/curadoria.png');

export function HomeScreen({ navigation }: HomeStackScreenProps<'Home'>) {
  const theme = useAppTheme();
  const { width, mode, isCompact } = useDevice();
  const density = useMemo(() => getResponsiveDensity(theme, width), [theme, width]);
  const tabAwareBottomPadding = useTabBarAwareBottomPadding();
  const heroHeight = useMemo(() => getResponsiveImageHeight(theme, width, 'hero') ?? 160, [theme, width]);
  const productImageHeight = useMemo(() => getResponsiveImageHeight(theme, width, 'grid') ?? 130, [theme, width]);
  const stackHighlights = useMemo(() => shouldStackHorizontalLayout(theme, width), [theme, width]);
  const styles = useMemo(
    () => createStyles(theme, mode, density, width, tabAwareBottomPadding, heroHeight, productImageHeight, stackHighlights),
    [density, heroHeight, mode, productImageHeight, stackHighlights, tabAwareBottomPadding, theme, width],
  );

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <SectionCard style={styles.banner} elevation={theme.elevation.medium} compact={mode !== 'tablet'}>
          <SafeImage source={CAPA_IMAGE} style={styles.bannerImage} resizeMode="cover" variant="hero" showLoader={false} />
          <Text style={styles.bannerTitle} numberOfLines={2} ellipsizeMode="tail">
            Semana Tech Prime
          </Text>
          <Text style={styles.bannerText} numberOfLines={2} ellipsizeMode="tail">
            Ofertas selecionadas para atualizar seu setup com equilibrio entre desempenho e custo.
          </Text>
          <CustomButton
            label="Explorar produtos"
            onPress={() => navigation.navigate('List')}
            size={isCompact ? 'compact' : mode === 'tablet' ? 'large' : 'regular'}
          />
        </SectionCard>

        <Text style={styles.sectionLabel} numberOfLines={1} ellipsizeMode="tail">
          Beneficios da curadoria
        </Text>

        <View style={[styles.highlightsRow, stackHighlights ? styles.highlightsStacked : null]}>
          <SectionCard style={styles.highlightCard} elevation={theme.elevation.low} compact={mode !== 'tablet'}>
            <SafeImage source={CURADORIA_IMAGE} style={styles.highlightImage} resizeMode="cover" variant="grid" showLoader={false} />
            <Text style={styles.highlightTitle} numberOfLines={2} ellipsizeMode="tail">
              Curadoria premium
            </Text>
            <Text style={styles.highlightText} numberOfLines={2} ellipsizeMode="tail">
              Selecao focada em desempenho real para uso diario.
            </Text>
          </SectionCard>

          <SectionCard style={styles.highlightCard} elevation={theme.elevation.low} compact={mode !== 'tablet'}>
            <SafeImage source={FRETE_IMAGE} style={styles.highlightImage} resizeMode="cover" variant="grid" showLoader={false} />
            <Text style={styles.highlightTitle} numberOfLines={2} ellipsizeMode="tail">
              Frete rapido
            </Text>
            <Text style={styles.highlightText} numberOfLines={2} ellipsizeMode="tail">
              Envio agil com previsao de entrega em ate 24h nas capitais.
            </Text>
          </SectionCard>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const createStyles = (
  theme: ReturnType<typeof useAppTheme>,
  mode: ReturnType<typeof useDevice>['mode'],
  density: ReturnType<typeof getResponsiveDensity>,
  width: number,
  tabAwareBottomPadding: number,
  heroHeight: number,
  productImageHeight: number,
  stackHighlights: boolean,
) =>
  StyleSheet.create({
    content: {
      ...createScreenContentStyle(theme, {
        width,
        gap: density.screenContentGap,
        bottomPadding: tabAwareBottomPadding,
      }),
    },
    banner: {
      gap: density.sectionCardCompactGap,
    },
    bannerImage: {
      width: '100%',
      height: heroHeight,
      borderRadius: theme.radius.lg,
    },
    bannerTitle: {
      color: theme.colors.onSurface,
      fontWeight: '800',
      fontSize: mode === 'compactPhone' ? 21 : mode === 'phone' ? 24 : 28,
      lineHeight: mode === 'compactPhone' ? 27 : mode === 'phone' ? 31 : 36,
    },
    bannerText: {
      color: theme.colors.onSurfaceVariant,
      fontSize: mode === 'compactPhone' ? 14 : theme.typography.body.fontSize,
      lineHeight: mode === 'compactPhone' ? 20 : 22,
      width: '100%',
    },
    sectionLabel: {
      color: theme.colors.onSurfaceVariant,
      fontSize: theme.typography.sectionLabel.fontSize,
      lineHeight: theme.typography.sectionLabel.lineHeight,
      fontWeight: theme.typography.sectionLabel.fontWeight,
      letterSpacing: theme.typography.sectionLabel.letterSpacing,
      textTransform: 'uppercase',
    },
    highlightsRow: {
      flexDirection: stackHighlights ? 'column' : 'row',
      gap: density.sectionCardRegularGap,
    },
    highlightsStacked: {},
    highlightCard: {
      flex: 1,
      gap: density.sectionCardCompactGap,
    },
    highlightImage: {
      width: '100%',
      height: Math.max(120, productImageHeight),
      borderRadius: theme.radius.md,
    },
    highlightTitle: {
      color: theme.colors.onSurface,
      fontWeight: '700',
      fontSize: mode === 'compactPhone' ? 16 : theme.typography.subtitle.fontSize,
      lineHeight: mode === 'compactPhone' ? 22 : theme.typography.subtitle.lineHeight,
    },
    highlightText: {
      color: theme.colors.onSurfaceVariant,
      lineHeight: mode === 'compactPhone' ? 19 : 20,
      fontSize: mode === 'compactPhone' ? 13 : 14,
    },
  });
