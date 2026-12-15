import type { ComponentType } from "react";
import type { SvgIconProps } from "@/shared/ui/mui";
import { Chip, Paper, Stack, Typography } from "@/shared/ui/mui";
import { styled } from "@/shared/ui/mui/styles";
import { AppBox } from "@/shared/components";
import {
  CalendarMonthRoundedIcon,
  DoneAllRoundedIcon,
  FitnessCenterRoundedIcon,
  LocalDrinkRoundedIcon,
  RestaurantRoundedIcon,
  TipsAndUpdatesRoundedIcon,
} from "@/shared/ui/icons";
import { getPublicMarketingUi, getPublicUi } from "@/shared/ui/public/publicUi";
import { getAppTokens } from "@/theme/runtime";

type AuthBenefit = {
  label: string;
  icon: ComponentType<SvgIconProps>;
  mobilePriority: boolean;
};

const AUTH_BENEFITS: readonly AuthBenefit[] = [
  { label: "Hábitos diários", icon: DoneAllRoundedIcon, mobilePriority: true },
  { label: "Treinos personalizados", icon: FitnessCenterRoundedIcon, mobilePriority: true },
  { label: "Refeições organizadas", icon: RestaurantRoundedIcon, mobilePriority: false },
  { label: "Hidratação inteligente", icon: LocalDrinkRoundedIcon, mobilePriority: true },
  { label: "Agenda integrada", icon: CalendarMonthRoundedIcon, mobilePriority: false },
  { label: "Progresso visual", icon: TipsAndUpdatesRoundedIcon, mobilePriority: false },
];

const AuthSidePanelRoot = styled(Paper)(({ theme }) => {
  const tokens = getAppTokens(theme);
  const publicUi = getPublicUi(theme);
  const marketingUi = getPublicMarketingUi(theme);

  return {
    display: "contents",
    [theme.breakpoints.up("md")]: {
      gridArea: "aside",
      minWidth: 0,
      minHeight: 620,
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      position: "relative",
      overflow: "hidden",
      padding: theme.spacing(5),
      border: "1px solid",
      borderColor: publicUi.borderColor.soft,
      borderRadius: tokens.component.card.radiusDesktop,
      color: "var(--mui-palette-text-primary)",
      backgroundColor: "var(--mui-palette-background-paper)",
      backgroundImage: marketingUi.hero?.background,
      boxShadow: marketingUi.feature?.stageShadow,
      "&::before": {
        content: '""',
        position: "absolute",
        width: 280,
        height: 280,
        top: -96,
        right: -84,
        borderRadius: publicUi.radius.pill,
        background: marketingUi.hero?.glowTop,
        opacity: 0.72,
      },
      "&::after": {
        content: '""',
        position: "absolute",
        width: 240,
        height: 240,
        bottom: -110,
        left: -72,
        borderRadius: publicUi.radius.pill,
        background: marketingUi.hero?.glowBottom,
        opacity: 0.58,
      },
    },
  };
});

const AuthPanelIntro = styled(Stack)(({ theme }) => ({
  gridArea: "intro",
  minWidth: 0,
  position: "relative",
  zIndex: 1,
  padding: theme.spacing(2.5),
  border: "1px solid",
  borderColor: getPublicUi(theme).borderColor.soft,
  borderRadius: getAppTokens(theme).component.card.radiusMobile,
  backgroundColor:
    "color-mix(in srgb, var(--mui-palette-background-paper) 90%, var(--mui-palette-primary-main))",
  backgroundImage: getPublicMarketingUi(theme).surface?.glassBackground,
  boxShadow: getPublicMarketingUi(theme).surface?.cardShadow,
  [theme.breakpoints.up("md")]: {
    padding: 0,
    border: 0,
    borderRadius: 0,
    backgroundColor: "transparent",
    backgroundImage: "none",
    boxShadow: "none",
  },
}));

const AuthPanelEyebrow = styled(Chip)(({ theme }) => ({
  alignSelf: "flex-start",
  borderRadius: getPublicUi(theme).radius.pill,
  borderColor: getPublicUi(theme).borderColor.soft,
  color: "var(--mui-palette-primary-dark)",
  backgroundColor: getPublicMarketingUi(theme).surface?.chipBackground,
  fontWeight: 800,
}));

const AuthPanelTitle = styled(Typography)(({ theme }) => ({
  maxWidth: "13ch",
  fontSize: "clamp(1.7rem, 6vw, 2.3rem)",
  lineHeight: 1.12,
  letterSpacing: "-0.04em",
  textWrap: "balance",
  [theme.breakpoints.up("md")]: {
    fontSize: "clamp(2.35rem, 4vw, 3.6rem)",
  },
}));

const AuthPanelDescription = styled(Typography)({
  maxWidth: "54ch",
  lineHeight: 1.75,
});

const AuthBenefitsSurface = styled(AppBox)(({ theme }) => ({
  gridArea: "benefits",
  minWidth: 0,
  position: "relative",
  zIndex: 1,
  padding: theme.spacing(2.5),
  border: "1px solid",
  borderColor: getPublicUi(theme).borderColor.soft,
  borderRadius: getAppTokens(theme).component.card.radiusMobile,
  backgroundColor:
    getPublicMarketingUi(theme).surface?.benefitBackground ||
    "var(--mui-palette-background-paper)",
  boxShadow: getPublicMarketingUi(theme).surface?.cardShadow,
  [theme.breakpoints.up("md")]: {
    padding: 0,
    border: 0,
    borderRadius: 0,
    backgroundColor: "transparent",
    boxShadow: "none",
  },
}));

const AuthBenefitsHeading = styled(Typography)(({ theme }) => ({
  marginBottom: theme.spacing(1.5),
  letterSpacing: "0.05em",
}));

const AuthBenefitsList = styled(AppBox)(({ theme }) => ({
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  gap: theme.spacing(1.25),
  [theme.breakpoints.up("sm")]: {
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  },
  [theme.breakpoints.up("md")]: {
    gridTemplateColumns: "minmax(0, 1fr)",
  },
  [theme.breakpoints.up("lg")]: {
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  },
}));

const AuthBenefitItem = styled(AppBox, {
  shouldForwardProp: (prop) => prop !== "mobilePriority",
})<{ mobilePriority: boolean }>(({ theme, mobilePriority }) => ({
  minWidth: 0,
  display: mobilePriority ? "flex" : "none",
  alignItems: "center",
  gap: theme.spacing(1.25),
  padding: theme.spacing(1.25),
  border: "1px solid",
  borderColor: getPublicUi(theme).borderColor.soft,
  borderRadius: getPublicUi(theme).radius.lg,
  backgroundColor:
    "color-mix(in srgb, var(--mui-palette-background-paper) 88%, var(--mui-palette-primary-main))",
  [theme.breakpoints.up("sm")]: {
    display: "flex",
  },
}));

const AuthBenefitIcon = styled(AppBox)(({ theme }) => ({
  width: 38,
  height: 38,
  display: "grid",
  placeItems: "center",
  flexShrink: 0,
  borderRadius: getPublicUi(theme).radius.md,
  color: "var(--mui-palette-primary-dark)",
  background: getPublicMarketingUi(theme).surface?.iconBackground,
  "& .MuiSvgIcon-root": {
    fontSize: 21,
  },
}));

export function AuthSidePanel() {
  return (
    <AuthSidePanelRoot
      role="complementary"
      elevation={0}
      aria-label="Benefícios da plataforma Saúde e Bem-Estar"
    >
      <AuthPanelIntro spacing={2}>
        <AuthPanelEyebrow label="Saúde e Bem-Estar" variant="outlined" />
        <AuthPanelTitle variant="h2">
          Sua rotina saudável em um só lugar.
        </AuthPanelTitle>
        <AuthPanelDescription color="text.secondary" variant="body1">
          Organize hábitos, treinos, refeições, hidratação e compromissos em uma plataforma
          simples, visual e integrada.
        </AuthPanelDescription>
      </AuthPanelIntro>

      <AuthBenefitsSurface>
        <AuthBenefitsHeading variant="overline" color="text.secondary" fontWeight={800}>
          Tudo conectado à sua rotina
        </AuthBenefitsHeading>
        <AuthBenefitsList component="ul">
          {AUTH_BENEFITS.map(({ label, icon: BenefitIcon, mobilePriority }) => (
            <AuthBenefitItem
              key={label}
              component="li"
              mobilePriority={mobilePriority}
            >
              <AuthBenefitIcon aria-hidden="true">
                <BenefitIcon />
              </AuthBenefitIcon>
              <Typography variant="body2" fontWeight={750}>
                {label}
              </Typography>
            </AuthBenefitItem>
          ))}
        </AuthBenefitsList>
      </AuthBenefitsSurface>
    </AuthSidePanelRoot>
  );
}
