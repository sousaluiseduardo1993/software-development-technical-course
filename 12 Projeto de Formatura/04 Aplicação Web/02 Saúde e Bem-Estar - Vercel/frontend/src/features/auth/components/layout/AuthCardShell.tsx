import type { ReactNode } from "react";
import { Chip, Divider, Paper, Stack, Typography } from "@/shared/ui/mui";
import { styled } from "@/shared/ui/mui/styles";
import { AppBox } from "@/shared/components";
import { getPublicMarketingUi, getPublicUi } from "@/shared/ui/public/publicUi";
import { getAppTokens } from "@/theme/runtime";

export type AuthCardShellProps = {
  eyebrow: string;
  title: string;
  subtitle: string;
  icon: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
};

const AuthCardRoot = styled(Paper)(({ theme }) => {
  const tokens = getAppTokens(theme);
  const publicUi = getPublicUi(theme);
  const marketingUi = getPublicMarketingUi(theme);

  return {
    width: "100%",
    minWidth: 0,
    position: "relative",
    overflow: "hidden",
    border: "1px solid",
    borderColor: publicUi.borderColor.soft,
    borderRadius: tokens.component.card.radiusDesktop,
    backgroundColor: "var(--mui-palette-background-paper)",
    backgroundImage: marketingUi.surface?.cardBackground,
    boxShadow: marketingUi.surface?.floatingShadow || publicUi.shadow.floating,
    padding: theme.spacing(3),
    [theme.breakpoints.up("sm")]: {
      padding: theme.spacing(4),
    },
    [theme.breakpoints.down("sm")]: {
      borderRadius: tokens.component.card.radiusMobile,
      boxShadow: marketingUi.surface?.cardShadow,
    },
  };
});

const AuthCardHeader = styled(Stack)(({ theme }) => ({
  gap: theme.spacing(1.5),
}));

const AuthCardEyebrowRow = styled(Stack)({
  minWidth: 0,
});

const AuthCardIcon = styled(AppBox)(({ theme }) => {
  const publicUi = getPublicUi(theme);
  const marketingUi = getPublicMarketingUi(theme);

  return {
    width: 46,
    height: 46,
    display: "grid",
    placeItems: "center",
    flexShrink: 0,
    border: "1px solid",
    borderColor: publicUi.borderColor.soft,
    borderRadius: publicUi.radius.lg,
    color: "var(--mui-palette-primary-dark)",
    background: marketingUi.surface?.iconBackground,
    "& .MuiSvgIcon-root": {
      fontSize: 25,
    },
  };
});

const AuthCardEyebrow = styled(Chip)(({ theme }) => ({
  minWidth: 0,
  maxWidth: "100%",
  borderRadius: getPublicUi(theme).radius.pill,
  borderColor: getPublicUi(theme).borderColor.soft,
  color: "var(--mui-palette-primary-dark)",
  backgroundColor: getPublicMarketingUi(theme).surface?.chipBackground,
  fontWeight: 800,
}));

const AuthCardTitle = styled(Typography)(({ theme }) => ({
  maxWidth: "18ch",
  fontSize: "clamp(1.75rem, 4.8vw, 2.35rem)",
  lineHeight: 1.12,
  letterSpacing: "-0.035em",
  textWrap: "balance",
  [theme.breakpoints.up("md")]: {
    fontSize: "clamp(2rem, 3vw, 2.55rem)",
  },
}));

const AuthCardSubtitle = styled(Typography)({
  maxWidth: "50ch",
  lineHeight: 1.7,
});

const AuthCardDivider = styled(Divider)(({ theme }) => ({
  marginTop: theme.spacing(2.5),
  marginBottom: theme.spacing(2.5),
  borderColor: getPublicUi(theme).borderColor.subtle,
}));

const AuthFormScope = styled(AppBox)(({ theme }) => {
  const tokens = getAppTokens(theme);
  const publicUi = getPublicUi(theme);
  const marketingUi = getPublicMarketingUi(theme);

  return {
    minWidth: 0,
    "& .app-form-layout": {
      gap: theme.spacing(2),
    },
    "& .app-form-layout-fieldset": {
      gap: theme.spacing(2),
    },
    "& .MuiFormControl-root": {
      width: "100%",
      minWidth: 0,
    },
    "& .MuiInputLabel-root": {
      color: "var(--mui-palette-text-secondary)",
      fontWeight: 650,
    },
    "& .MuiOutlinedInput-root": {
      minHeight: 54,
      borderRadius: tokens.component.input.radius,
      backgroundColor:
        "color-mix(in srgb, var(--mui-palette-background-paper) 92%, var(--mui-palette-primary-main))",
      transition: tokens.component.input.transition,
      "& fieldset": {
        borderColor: publicUi.borderColor.soft,
      },
      "&:hover fieldset": {
        borderColor: publicUi.borderColor.strong,
      },
      "&.Mui-focused": {
        boxShadow: "var(--app-focus-ring-soft)",
      },
    },
    "& .MuiFormHelperText-root": {
      marginTop: theme.spacing(0.75),
      marginLeft: theme.spacing(0.25),
      lineHeight: 1.5,
    },
    "& .app-form-layout-actions": {
      marginTop: theme.spacing(0.25),
    },
    "& .MuiButton-root": {
      minHeight: tokens.touch.minTarget,
      borderRadius: tokens.component.button.radius,
      fontWeight: 800,
    },
    "& .MuiButton-containedPrimary": {
      boxShadow: publicUi.shadow.authCta,
      "&:hover": {
        boxShadow: marketingUi.surface?.cardHoverShadow,
      },
    },
    "& .MuiAlert-root, & .app-loading-state, & .app-error-state": {
      borderRadius: tokens.component.alert.radius,
    },
    "& .MuiAlert-root": {
      alignItems: "flex-start",
      border: "1px solid",
    },
  };
});

const AuthCardFooter = styled(Stack)(({ theme }) => ({
  marginTop: theme.spacing(2.5),
  paddingTop: theme.spacing(2.5),
  borderTop: "1px solid",
  borderColor: getPublicUi(theme).borderColor.subtle,
  textAlign: "center",
}));

export function AuthCardShell({
  eyebrow,
  title,
  subtitle,
  icon,
  children,
  footer,
}: AuthCardShellProps) {
  return (
    <AuthCardRoot role="region" elevation={0} aria-labelledby="auth-page-title">
      <AuthCardHeader>
        <AuthCardEyebrowRow direction="row" spacing={1.25} alignItems="center">
          <AuthCardIcon aria-hidden="true">{icon}</AuthCardIcon>
          <AuthCardEyebrow label={eyebrow} variant="outlined" />
        </AuthCardEyebrowRow>
        <AuthCardTitle id="auth-page-title" variant="h3" variantMapping={{ h3: "h1" }}>
          {title}
        </AuthCardTitle>
        <AuthCardSubtitle color="text.secondary" variant="body1">
          {subtitle}
        </AuthCardSubtitle>
      </AuthCardHeader>

      <AuthCardDivider />
      <AuthFormScope>{children}</AuthFormScope>
      {footer ? <AuthCardFooter>{footer}</AuthCardFooter> : null}
    </AuthCardRoot>
  );
}
