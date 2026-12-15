import { CardContent, Grid, Typography } from "@/shared/ui/mui";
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
import { landingRoutineItems } from "@/features/marketing/pages/landing/landingContent";
import { getPublicMarketingUi, getPublicUi } from "@/shared/ui/public/publicUi";

const CenteredHeading = styled(LandingHeading)(({ theme }) => ({
  marginInline: "auto",
  marginBottom: theme.spacing(4.5),
  alignItems: "center",
  textAlign: "center",
}));

const RoutineTitle = styled(LandingTitle)({
  maxWidth: "21ch",
});

const RoutineCard = styled(AppCard)(({ theme }) => ({
  height: "100%",
  borderRadius: getPublicUi(theme).radius.xl,
  borderColor: getPublicUi(theme).borderColor.subtle,
  background: getPublicMarketingUi(theme).surface?.cardBackground,
  boxShadow: getPublicMarketingUi(theme).surface?.cardShadow,
  transition: getPublicUi(theme).transition.smooth,
  "@media (hover: hover)": {
    "&:hover": {
      transform: `translateY(${theme.spacing(-0.45)})`,
      borderColor: getPublicUi(theme).borderColor.strong,
      boxShadow: getPublicMarketingUi(theme).surface?.cardHoverShadow,
      "& .landing-routine-icon": {
        transform: "scale(1.06)",
      },
    },
  },
}));

const RoutineCardContent = styled(CardContent)(({ theme }) => ({
  height: "100%",
  display: "flex",
  flexDirection: "column",
  gap: theme.spacing(1.25),
  padding: theme.spacing(2.4),
  "&:last-child": {
    paddingBottom: theme.spacing(2.4),
  },
}));

const RoutineIconTile = styled(LandingIconTile)(({ theme }) => ({
  marginBottom: theme.spacing(0.5),
  transition: getPublicUi(theme).transition.scale,
}));

export function LandingRoutineGrid() {
  return (
    <LandingSection
      component="section"
      id="rotina"
      tone="soft"
      aria-labelledby="landing-routine-title"
    >
      <LandingContainer maxWidth="lg" layout="public">
        <CenteredHeading>
          <LandingEyebrow label="Rotina integrada" variant="outlined" />
          <RoutineTitle id="landing-routine-title" as="h2" variant="h3">
            Tudo que sua rotina precisa em um só lugar.
          </RoutineTitle>
          <LandingDescription color="text.secondary">
            Cada área conversa com a próxima para transformar informação em uma rotina mais clara,
            leve e consistente.
          </LandingDescription>
        </CenteredHeading>

        <Grid container spacing={2}>
          {landingRoutineItems.map((item) => (
            <Grid key={item.id} size={{ xs: 12, sm: 6, md: 4 }}>
              <RoutineCard>
                <RoutineCardContent>
                  <RoutineIconTile className="landing-routine-icon">
                    <LandingIcon icon={item.icon} />
                  </RoutineIconTile>
                  <Typography variant="h6" component="h3">
                    {item.title}
                  </Typography>
                  <Typography color="text.secondary" lineHeight={1.62}>
                    {item.description}
                  </Typography>
                </RoutineCardContent>
              </RoutineCard>
            </Grid>
          ))}
        </Grid>
      </LandingContainer>
    </LandingSection>
  );
}
