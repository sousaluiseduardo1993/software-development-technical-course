import { CardContent, Grid, Stack, Typography } from "@/shared/ui/mui";
import { styled } from "@/shared/ui/mui/styles";
import { AppCard } from "@/shared/components";
import { LandingIcon } from "@/features/marketing/pages/landing/components/LandingIcon";
import {
  LandingContainer,
  LandingDescription,
  LandingEyebrow,
  LandingHeading,
  LandingIconTile,
  LandingSection,
  LandingTitle,
} from "@/features/marketing/pages/landing/components/landingStyles";
import { landingValueItems } from "@/features/marketing/pages/landing/landingContent";
import { getPublicMarketingUi, getPublicUi } from "@/shared/ui/public/publicUi";

const ValueSection = styled(LandingSection)(({ theme }) => ({
  paddingTop: theme.spacing(6),
  paddingBottom: theme.spacing(6),
  [theme.breakpoints.up("md")]: {
    paddingTop: theme.spacing(7.5),
    paddingBottom: theme.spacing(8),
  },
}));

const CenteredHeading = styled(LandingHeading)(({ theme }) => ({
  marginInline: "auto",
  marginBottom: theme.spacing(4),
  alignItems: "center",
  textAlign: "center",
}));

const CenteredTitle = styled(LandingTitle)({
  maxWidth: "19ch",
});

const ValueCard = styled(AppCard)(({ theme }) => ({
  height: "100%",
  borderRadius: getPublicUi(theme).radius.xl,
  borderColor: getPublicUi(theme).borderColor.subtle,
  background: getPublicMarketingUi(theme).surface?.cardBackground,
  boxShadow: getPublicMarketingUi(theme).surface?.cardShadow,
  transition: getPublicUi(theme).transition.smooth,
  "@media (hover: hover)": {
    "&:hover": {
      transform: `translateY(${theme.spacing(-0.5)})`,
      borderColor: getPublicUi(theme).borderColor.strong,
      boxShadow: getPublicMarketingUi(theme).surface?.cardHoverShadow,
    },
  },
}));

const ValueCardContent = styled(CardContent)(({ theme }) => ({
  height: "100%",
  display: "flex",
  flexDirection: "column",
  gap: theme.spacing(1.5),
  padding: theme.spacing(2.5),
  "&:last-child": {
    paddingBottom: theme.spacing(2.5),
  },
  [theme.breakpoints.up("md")]: {
    padding: theme.spacing(3),
    "&:last-child": {
      paddingBottom: theme.spacing(3),
    },
  },
}));

export function LandingValueGrid() {
  return (
    <ValueSection component="section" aria-labelledby="landing-value-title">
      <LandingContainer maxWidth="lg" layout="public">
        <CenteredHeading>
          <LandingEyebrow label="Visão rápida" variant="outlined" />
          <CenteredTitle id="landing-value-title" as="h2" variant="h3">
            Menos dispersão. Mais clareza para evoluir.
          </CenteredTitle>
          <LandingDescription color="text.secondary">
            A plataforma Saúde e Bem-Estar conecta os pilares da sua rotina em uma experiência
            simples de acompanhar e fácil de manter.
          </LandingDescription>
        </CenteredHeading>

        <Grid container spacing={2.25}>
          {landingValueItems.map((item) => (
            <Grid
              key={item.id}
              size={{ xs: 12, sm: 6, md: 4 }}
              offset={{ sm: item.id === "progress" ? 3 : 0, md: 0 }}
            >
              <ValueCard>
                <ValueCardContent>
                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <LandingIconTile>
                      <LandingIcon icon={item.icon} />
                    </LandingIconTile>
                    <Typography variant="h5" color="primary.main">
                      {item.value}
                    </Typography>
                  </Stack>
                  <Typography variant="h6" component="h3">
                    {item.title}
                  </Typography>
                  <Typography color="text.secondary" lineHeight={1.65}>
                    {item.description}
                  </Typography>
                </ValueCardContent>
              </ValueCard>
            </Grid>
          ))}
        </Grid>
      </LandingContainer>
    </ValueSection>
  );
}
