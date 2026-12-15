import { Link } from "react-router-dom";
import { CardActions, CardContent, Chip, Divider, Grid, Stack, Typography } from "@/shared/ui/mui";
import { styled } from "@/shared/ui/mui/styles";
import { AppBox, AppButton, AppCard } from "@/shared/components";
import { LandingIcon } from "@/features/marketing/pages/landing/components/LandingIcon";
import {
  LandingContainer,
  LandingDescription,
  LandingEyebrow,
  LandingHeading,
  LandingSection,
  LandingTitle,
} from "@/features/marketing/pages/landing/components/landingStyles";
import { landingPlans } from "@/features/marketing/pages/landing/landingContent";
import { ROUTES } from "@/shared/navigation/routes";
import { getPublicMarketingUi, getPublicUi } from "@/shared/ui/public/publicUi";

const PricingHeading = styled(LandingHeading)(({ theme }) => ({
  marginInline: "auto",
  marginBottom: theme.spacing(4.5),
  alignItems: "center",
  textAlign: "center",
}));

const PricingTitle = styled(LandingTitle)({
  maxWidth: "20ch",
});

const PlanCard = styled(AppCard, {
  shouldForwardProp: (prop) => prop !== "highlight",
})<{ highlight: boolean }>(({ theme, highlight }) => ({
  position: "relative",
  height: "100%",
  display: "flex",
  flexDirection: "column",
  overflow: "visible",
  borderRadius: getPublicUi(theme).radius.xl,
  borderWidth: highlight ? 2 : 1,
  borderColor: highlight
    ? "var(--mui-palette-primary-main)"
    : getPublicUi(theme).borderColor.soft,
  background: highlight
    ? getPublicMarketingUi(theme).plans?.cardHighlight
    : getPublicMarketingUi(theme).plans?.cardDefault,
  boxShadow: highlight
    ? getPublicMarketingUi(theme).plans?.highlightShadow
    : getPublicMarketingUi(theme).surface?.cardShadow,
  transition: getPublicUi(theme).transition.smooth,
  [theme.breakpoints.up("md")]: {
    transform: highlight ? `translateY(${theme.spacing(-1)})` : "none",
  },
  "@media (hover: hover)": {
    "&:hover": {
      borderColor: "var(--mui-palette-primary-main)",
      boxShadow: getPublicMarketingUi(theme).surface?.cardHoverShadow,
      transform: highlight
        ? `translateY(${theme.spacing(-1.5)})`
        : `translateY(${theme.spacing(-0.5)})`,
    },
  },
}));

const PlanContent = styled(CardContent)(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  gap: theme.spacing(2),
  flexGrow: 1,
  padding: theme.spacing(2.75),
  "&:last-child": {
    paddingBottom: theme.spacing(2.75),
  },
  [theme.breakpoints.up("md")]: {
    padding: theme.spacing(3.25),
    "&:last-child": {
      paddingBottom: theme.spacing(3.25),
    },
  },
}));

const PlanBadge = styled(Chip, {
  shouldForwardProp: (prop) => prop !== "highlight",
})<{ highlight: boolean }>(({ theme, highlight }) => ({
  alignSelf: "flex-start",
  borderRadius: getPublicUi(theme).radius.pill,
  fontWeight: 800,
  backgroundColor: highlight
    ? "var(--mui-palette-primary-main)"
    : getPublicMarketingUi(theme).surface?.chipBackground,
  color: highlight ? "var(--mui-palette-primary-contrastText)" : "var(--mui-palette-text-primary)",
}));

const PlanPeriod = styled(AppBox)(({ theme }) => ({
  padding: theme.spacing(1.5, 0),
}));

const PlanDivider = styled(Divider)(({ theme }) => ({
  borderColor: getPublicUi(theme).borderColor.subtle,
}));

const PlanBenefits = styled(Stack)(({ theme }) => ({
  gap: theme.spacing(1.25),
}));

const PlanBenefit = styled(Stack)(({ theme }) => ({
  gap: theme.spacing(1.1),
  alignItems: "flex-start",
}));

const PlanCheck = styled(LandingIcon)(({ theme }) => ({
  marginTop: theme.spacing(0.1),
  flexShrink: 0,
  color: "var(--mui-palette-primary-main)",
  fontSize: 21,
}));

const PlanActions = styled(CardActions)(({ theme }) => ({
  padding: theme.spacing(0, 2.75, 2.75),
  [theme.breakpoints.up("md")]: {
    padding: theme.spacing(0, 3.25, 3.25),
  },
  "& .MuiButton-root": {
    width: "100%",
    minHeight: 50,
    borderRadius: getPublicUi(theme).radius.md,
  },
}));

export function LandingPricingSection() {
  return (
    <LandingSection component="section" id="planos" aria-labelledby="landing-pricing-title">
      <LandingContainer maxWidth="md" layout="public">
        <PricingHeading>
          <LandingEyebrow label="Planos" variant="outlined" />
          <PricingTitle id="landing-pricing-title" as="h2" variant="h3">
            Escolha como começar sua evolução.
          </PricingTitle>
          <LandingDescription color="text.secondary">
            Experimente a plataforma Saúde e Bem-Estar por um mês e descubra qual experiência
            combina melhor com a sua rotina.
          </LandingDescription>
        </PricingHeading>

        <Grid container spacing={2.5} alignItems="stretch">
          {landingPlans.map((plan) => {
            const titleId = `landing-plan-${plan.id}`;
            return (
              <Grid key={plan.id} size={{ xs: 12, md: 6 }}>
                <PlanCard highlight={plan.highlight} aria-labelledby={titleId}>
                  <PlanContent>
                    <PlanBadge
                      highlight={plan.highlight}
                      label={plan.badge}
                      variant={plan.highlight ? "filled" : "outlined"}
                    />
                    <AppBox>
                      <Typography id={titleId} variant="h5" component="h3" gutterBottom>
                        {plan.title}
                      </Typography>
                      <Typography color="text.secondary" lineHeight={1.6}>
                        {plan.description}
                      </Typography>
                    </AppBox>
                    <PlanPeriod>
                      <Typography variant="overline" color="text.secondary">
                        Período inicial
                      </Typography>
                      <Typography variant="h4" color={plan.highlight ? "primary.main" : "text.primary"}>
                        1 mês grátis
                      </Typography>
                    </PlanPeriod>
                    <PlanDivider />
                    <PlanBenefits>
                      {plan.bullets.map((bullet) => (
                        <PlanBenefit key={bullet} direction="row">
                          <PlanCheck icon="habits" aria-hidden="true" />
                          <Typography>{bullet}</Typography>
                        </PlanBenefit>
                      ))}
                    </PlanBenefits>
                    <Typography variant="body2" color="text.secondary" lineHeight={1.55}>
                      {plan.supportingText}
                    </Typography>
                  </PlanContent>
                  <PlanActions>
                    <AppButton
                      action={plan.highlight ? "primary" : "quiet"}
                      component={Link}
                      to={ROUTES.register}
                      variant={plan.highlight ? "contained" : "outlined"}
                    >
                      {plan.cta}
                    </AppButton>
                  </PlanActions>
                </PlanCard>
              </Grid>
            );
          })}
        </Grid>
      </LandingContainer>
    </LandingSection>
  );
}
