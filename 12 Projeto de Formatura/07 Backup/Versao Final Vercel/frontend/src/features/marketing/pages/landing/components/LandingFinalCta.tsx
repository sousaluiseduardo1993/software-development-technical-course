import { Link } from "react-router-dom";
import { Paper, Stack, Typography } from "@/shared/ui/mui";
import { styled } from "@/shared/ui/mui/styles";
import { AppButton } from "@/shared/components";
import { LandingIcon } from "@/features/marketing/pages/landing/components/LandingIcon";
import {
  LandingContainer,
  LandingSection,
} from "@/features/marketing/pages/landing/components/landingStyles";
import { ROUTES } from "@/shared/navigation/routes";
import { getPublicMarketingUi, getPublicUi } from "@/shared/ui/public/publicUi";

const FinalSection = styled(LandingSection)(({ theme }) => ({
  paddingTop: theme.spacing(3),
  [theme.breakpoints.up("md")]: {
    paddingTop: theme.spacing(4),
  },
}));

const FinalSurface = styled(Paper)(({ theme }) => ({
  position: "relative",
  isolation: "isolate",
  display: "grid",
  gap: theme.spacing(3),
  overflow: "hidden",
  padding: theme.spacing(3),
  borderRadius: getPublicUi(theme).radius.xl,
  border: "1px solid",
  borderColor: getPublicUi(theme).borderColor.strong,
  background: getPublicMarketingUi(theme).cta?.background,
  boxShadow: getPublicMarketingUi(theme).cta?.shadow,
  "&::after": {
    content: '""',
    position: "absolute",
    right: -90,
    bottom: -150,
    width: 320,
    height: 320,
    borderRadius: "50%",
    background: getPublicMarketingUi(theme).cta?.orb,
    pointerEvents: "none",
    zIndex: -1,
  },
  [theme.breakpoints.up("md")]: {
    gridTemplateColumns: "minmax(0, 1fr) auto",
    alignItems: "center",
    padding: theme.spacing(5),
  },
}));

const FinalCopy = styled(Stack)(({ theme }) => ({
  gap: theme.spacing(1.25),
  maxWidth: 700,
}));

const FinalLabel = styled(Stack)(({ theme }) => ({
  gap: theme.spacing(1),
  alignItems: "center",
  color: "var(--mui-palette-primary-dark)",
}));

const FinalActions = styled(Stack)(({ theme }) => ({
  alignItems: "stretch",
  "& .MuiButton-root": {
    minHeight: 50,
    borderRadius: getPublicUi(theme).radius.md,
    whiteSpace: "nowrap",
  },
  [theme.breakpoints.up("sm")]: {
    alignItems: "center",
  },
  [theme.breakpoints.up("md")]: {
    minWidth: 230,
  },
}));

export function LandingFinalCta() {
  return (
    <FinalSection component="section" aria-labelledby="landing-final-cta-title">
      <LandingContainer maxWidth="lg" layout="public">
        <FinalSurface elevation={0}>
          <FinalCopy>
            <FinalLabel direction="row">
              <LandingIcon icon="integrated" />
              <Typography variant="overline" fontWeight={800}>
                Comece no seu ritmo
              </Typography>
            </FinalLabel>
            <Typography id="landing-final-cta-title" component="h2" variant="h3">
              Sua próxima rotina começa agora.
            </Typography>
            <Typography color="text.secondary" fontSize="1.05rem" lineHeight={1.65}>
              Centralize seus hábitos, acompanhe sua evolução e transforme intenção em consistência
              com a plataforma Saúde e Bem-Estar.
            </Typography>
          </FinalCopy>
          <FinalActions spacing={1.25}>
            <AppButton action="primary" component={Link} to={ROUTES.register} size="large">
              Criar minha conta
            </AppButton>
            <AppButton
              action="quiet"
              component={Link}
              to={ROUTES.login}
              variant="outlined"
              size="large"
            >
              Área do aluno
            </AppButton>
          </FinalActions>
        </FinalSurface>
      </LandingContainer>
    </FinalSection>
  );
}
