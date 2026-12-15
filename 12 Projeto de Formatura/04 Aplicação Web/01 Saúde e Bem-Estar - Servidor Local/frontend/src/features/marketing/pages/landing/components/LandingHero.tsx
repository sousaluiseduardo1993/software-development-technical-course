import { Link } from "react-router-dom";
import { Chip, Grid, Paper, Stack, Typography } from "@/shared/ui/mui";
import { styled } from "@/shared/ui/mui/styles";
import { cardPrincipalSaudeBemEstar } from "@/assets/images";
import { AppBox, AppButton, AppContainer } from "@/shared/components";
import { LandingIcon } from "@/features/marketing/pages/landing/components/LandingIcon";
import { landingHeroIndicators } from "@/features/marketing/pages/landing/landingContent";
import { ROUTES } from "@/shared/navigation/routes";
import { buildLandingSectionHref } from "@/shared/navigation/publicNavigation";
import { getPublicMarketingUi, getPublicUi } from "@/shared/ui/public/publicUi";

const HeroSection = styled(AppBox)(({ theme }) => ({
  position: "relative",
  isolation: "isolate",
  scrollMarginTop: getPublicUi(theme).sectionScrollMarginTop.xs,
  overflow: "clip",
  borderBottom: "1px solid",
  borderColor: getPublicUi(theme).borderColor.subtle,
  backgroundColor: "var(--mui-palette-background-paper)",
  backgroundImage: getPublicMarketingUi(theme).hero?.background,
  paddingTop: theme.spacing(5),
  paddingBottom: theme.spacing(7),
  "&::before": {
    content: '""',
    position: "absolute",
    width: 440,
    height: 440,
    top: -230,
    right: -160,
    borderRadius: "50%",
    background: getPublicMarketingUi(theme).hero?.glowTop,
    filter: "blur(4px)",
    pointerEvents: "none",
    zIndex: -1,
  },
  "&::after": {
    content: '""',
    position: "absolute",
    width: 360,
    height: 360,
    left: -220,
    bottom: -210,
    borderRadius: "50%",
    background: getPublicMarketingUi(theme).hero?.glowBottom,
    pointerEvents: "none",
    zIndex: -1,
  },
  [theme.breakpoints.up("md")]: {
    scrollMarginTop: getPublicUi(theme).sectionScrollMarginTop.md,
    paddingTop: theme.spacing(8),
    paddingBottom: theme.spacing(10),
  },
}));

const HeroGrid = styled(Grid)(({ theme }) => ({
  alignItems: "center",
  rowGap: theme.spacing(5),
}));

const HeroCopy = styled(Stack)(({ theme }) => ({
  gap: theme.spacing(2.25),
  maxWidth: 650,
}));

const HeroBadge = styled(Chip)(({ theme }) => ({
  alignSelf: "flex-start",
  minHeight: 34,
  borderRadius: getPublicUi(theme).radius.pill,
  borderColor: getPublicUi(theme).borderColor.soft,
  backgroundColor: getPublicMarketingUi(theme).surface?.chipBackground,
  color: "var(--mui-palette-primary-dark)",
  fontWeight: 800,
}));

const HeroTitle = styled(Typography)(({ theme }) => ({
  maxWidth: "13ch",
  fontSize: "clamp(2.55rem, 8vw, 4rem)",
  lineHeight: 1.02,
  letterSpacing: "-0.045em",
  textWrap: "balance",
  "& strong": {
    color: "var(--mui-palette-primary-main)",
    fontWeight: "inherit",
  },
  [theme.breakpoints.up("lg")]: {
    fontSize: "clamp(3.45rem, 4.2vw, 4.85rem)",
  },
}));

const HeroSubtitle = styled(Typography)(({ theme }) => ({
  maxWidth: "58ch",
  fontSize: "1.05rem",
  lineHeight: 1.7,
  [theme.breakpoints.up("md")]: {
    fontSize: "1.16rem",
  },
}));

const HeroActions = styled(Stack)(({ theme }) => ({
  alignItems: "stretch",
  "& > .MuiButton-root": {
    minHeight: 50,
    width: "100%",
    borderRadius: getPublicUi(theme).radius.md,
    paddingInline: theme.spacing(2.5),
  },
  [theme.breakpoints.up("sm")]: {
    alignItems: "center",
    "& > .MuiButton-root": {
      width: "auto",
      minWidth: "var(--app-public-cta-min-width, 164px)",
    },
  },
}));

const HeroIndicators = styled(Stack)(({ theme }) => ({
  paddingTop: theme.spacing(0.5),
}));

const HeroIndicator = styled(AppBox)(({ theme }) => ({
  display: "inline-flex",
  alignItems: "center",
  gap: theme.spacing(0.85),
  color: "var(--mui-palette-text-secondary)",
  fontSize: "0.84rem",
  fontWeight: 700,
}));

const HeroIndicatorDot = styled("span")({
  width: 7,
  height: 7,
  flexShrink: 0,
  borderRadius: "50%",
  backgroundColor: "var(--mui-palette-primary-main)",
  boxShadow: "0 0 0 4px color-mix(in srgb, var(--mui-palette-primary-main) 14%, transparent)",
});

const HeroVisual = styled(Paper)(({ theme }) => ({
  position: "relative",
  width: "100%",
  padding: theme.spacing(1),
  borderRadius: getPublicUi(theme).radius.xl,
  border: "1px solid",
  borderColor: getPublicUi(theme).borderColor.soft,
  background: getPublicMarketingUi(theme).surface?.glassBackground,
  boxShadow: getPublicMarketingUi(theme).hero?.mediaShadow,
  overflow: "visible",
  [theme.breakpoints.up("md")]: {
    padding: theme.spacing(1.4),
  },
}));

const HeroImageFrame = styled(AppBox)(({ theme }) => ({
  overflow: "hidden",
  borderRadius: getPublicUi(theme).radius.lg,
  backgroundColor: "var(--mui-palette-background-paper)",
}));

const HeroImage = styled("img")({
  display: "block",
  width: "100%",
  height: "auto",
  aspectRatio: "1672 / 941",
  objectFit: "cover",
  objectPosition: "center",
});

const HeroFloatingCard = styled(Paper)(({ theme }) => ({
  position: "absolute",
  right: theme.spacing(2),
  bottom: theme.spacing(-2.25),
  display: "none",
  alignItems: "center",
  gap: theme.spacing(1.25),
  maxWidth: 220,
  padding: theme.spacing(1.25, 1.5),
  borderRadius: getPublicUi(theme).radius.lg,
  border: "1px solid",
  borderColor: getPublicUi(theme).borderColor.soft,
  background: getPublicMarketingUi(theme).surface?.glassBackground,
  boxShadow: getPublicMarketingUi(theme).surface?.floatingShadow,
  [theme.breakpoints.up("sm")]: {
    display: "flex",
  },
}));

export function LandingHero() {
  return (
    <HeroSection id="inicio">
      <AppContainer maxWidth="lg" layout="public">
        <HeroGrid container columnSpacing={{ xs: 0, lg: 6 }}>
          <Grid size={{ xs: 12, lg: 5 }}>
            <HeroCopy>
              <HeroBadge
                icon={<LandingIcon icon="integrated" fontSize="small" />}
                label="Plataforma de rotina e performance"
                variant="outlined"
              />
              <HeroTitle as="h1" variant="h1">
                Sua saúde. Sua rotina. Seu <strong>bem-estar.</strong>
              </HeroTitle>
              <HeroSubtitle color="text.secondary">
                Organize hábitos, treinos, refeições, hidratação e compromissos em uma plataforma
                visual, simples e inteligente.
              </HeroSubtitle>
              <HeroActions direction={{ xs: "column", sm: "row" }} spacing={1.25}>
                <AppButton action="primary" component={Link} to={ROUTES.register} size="large">
                  Começar agora
                </AppButton>
                <AppButton
                  action="quiet"
                  component={Link}
                  to={buildLandingSectionHref("alimentacao")}
                  variant="outlined"
                  size="large"
                >
                  Ver recursos
                </AppButton>
              </HeroActions>
              <HeroIndicators direction="row" flexWrap="wrap" gap={1.5}>
                {landingHeroIndicators.map((item) => (
                  <HeroIndicator key={item}>
                    <HeroIndicatorDot />
                    {item}
                  </HeroIndicator>
                ))}
              </HeroIndicators>
            </HeroCopy>
          </Grid>

          <Grid size={{ xs: 12, lg: 7 }}>
            <HeroVisual elevation={0}>
              <HeroImageFrame>
                <HeroImage
                  src={cardPrincipalSaudeBemEstar}
                  alt="Painel da plataforma Saúde e Bem-Estar exibido em notebook e celular ao lado de acessórios de treino"
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  width={1672}
                  height={941}
                  sizes="(max-width: 599px) 94vw, (max-width: 1199px) 88vw, 660px"
                />
              </HeroImageFrame>
              <HeroFloatingCard elevation={0}>
                <LandingIcon icon="habits" color="primary" />
                <AppBox>
                  <Typography variant="subtitle2" fontWeight={800}>
                    6 áreas conectadas
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Uma rotina, uma visão
                  </Typography>
                </AppBox>
              </HeroFloatingCard>
            </HeroVisual>
          </Grid>
        </HeroGrid>
      </AppContainer>
    </HeroSection>
  );
}
