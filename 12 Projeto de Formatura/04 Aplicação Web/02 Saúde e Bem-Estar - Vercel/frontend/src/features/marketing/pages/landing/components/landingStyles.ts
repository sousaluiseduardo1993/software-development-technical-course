import { Chip, Stack, Typography } from "@/shared/ui/mui";
import { styled } from "@/shared/ui/mui/styles";
import { AppBox, AppContainer } from "@/shared/components";
import { getPublicMarketingUi, getPublicUi } from "@/shared/ui/public/publicUi";

type SectionTone = "default" | "soft";

export const LandingSection = styled(AppBox, {
  shouldForwardProp: (prop) => prop !== "tone",
})<{ tone?: SectionTone }>(({ theme, tone = "default" }) => ({
  position: "relative",
  scrollMarginTop: getPublicUi(theme).sectionScrollMarginTop.xs,
  paddingTop: theme.spacing(getPublicUi(theme).spacing.sectionY.xs),
  paddingBottom: theme.spacing(getPublicUi(theme).spacing.sectionY.xs),
  overflow: "clip",
  backgroundColor: tone === "soft" ? "var(--mui-palette-background-paper)" : "transparent",
  backgroundImage:
    tone === "soft" ? getPublicMarketingUi(theme).section?.softBackground : "none",
  [theme.breakpoints.up("md")]: {
    scrollMarginTop: getPublicUi(theme).sectionScrollMarginTop.md,
    paddingTop: theme.spacing(getPublicUi(theme).spacing.sectionY.md),
    paddingBottom: theme.spacing(getPublicUi(theme).spacing.sectionY.md),
  },
}));

export const LandingContainer = styled(AppContainer)({
  position: "relative",
  zIndex: 1,
});

export const LandingHeading = styled(Stack)(({ theme }) => ({
  maxWidth: 720,
  gap: theme.spacing(1.5),
}));

export const LandingEyebrow = styled(Chip)(({ theme }) => ({
  alignSelf: "flex-start",
  minHeight: 32,
  borderRadius: getPublicUi(theme).radius.pill,
  borderColor: getPublicUi(theme).borderColor.soft,
  backgroundColor: getPublicMarketingUi(theme).surface?.chipBackground,
  color: "var(--mui-palette-primary-dark)",
  fontWeight: 800,
  letterSpacing: "0.01em",
}));

export const LandingTitle = styled(Typography)(({ theme }) => ({
  maxWidth: "18ch",
  textWrap: "balance",
  [theme.breakpoints.down("sm")]: {
    fontSize: "clamp(1.9rem, 9vw, 2.45rem)",
  },
}));

export const LandingDescription = styled(Typography)(({ theme }) => ({
  maxWidth: "62ch",
  fontSize: "1rem",
  lineHeight: 1.72,
  [theme.breakpoints.up("md")]: {
    fontSize: "1.08rem",
  },
}));

export const LandingIconTile = styled(AppBox)(({ theme }) => ({
  width: 48,
  height: 48,
  display: "grid",
  placeItems: "center",
  flexShrink: 0,
  borderRadius: getPublicUi(theme).radius.md,
  color: "var(--mui-palette-primary-dark)",
  background: getPublicMarketingUi(theme).surface?.iconBackground,
  border: "1px solid",
  borderColor: getPublicUi(theme).borderColor.soft,
  "& .MuiSvgIcon-root": {
    fontSize: 25,
  },
}));
