import type { ReactNode } from "react";
import { styled } from "@/shared/ui/mui/styles";
import { AppBox, AppContainer } from "@/shared/components";
import { PublicShell } from "@/shared/ui/public/PublicShell";
import { getPublicMarketingUi } from "@/shared/ui/public/publicUi";
import { AuthCardShell } from "@/features/auth/components/layout/AuthCardShell";
import { AuthSidePanel } from "@/features/auth/components/layout/AuthSidePanel";

export type AuthPageFrameProps = {
  eyebrow: string;
  title: string;
  subtitle: string;
  icon: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
};

const AuthPageSurface = styled(AppBox)(({ theme }) => ({
  width: "100%",
  minWidth: 0,
  minHeight: "clamp(720px, 78dvh, 1040px)",
  display: "grid",
  alignItems: "center",
  position: "relative",
  isolation: "isolate",
  overflow: "clip",
  paddingTop: theme.spacing(5),
  paddingBottom: theme.spacing(6),
  backgroundColor: getPublicMarketingUi(theme).shell?.pageSolid,
  backgroundImage:
    "radial-gradient(circle at 8% 16%, color-mix(in srgb, var(--mui-palette-primary-main) 12%, transparent), transparent 28%), radial-gradient(circle at 92% 78%, color-mix(in srgb, var(--mui-palette-secondary-main) 10%, transparent), transparent 30%), linear-gradient(180deg, color-mix(in srgb, var(--mui-palette-background-default) 95%, var(--mui-palette-primary-main)), var(--mui-palette-background-default))",
  [theme.breakpoints.up("md")]: {
    paddingTop: theme.spacing(7),
    paddingBottom: theme.spacing(8),
  },
}));

const AuthPageContainer = styled(AppContainer)(({ theme }) => ({
  position: "relative",
  zIndex: 1,
  paddingLeft: theme.spacing(2),
  paddingRight: theme.spacing(2),
  [theme.breakpoints.up("sm")]: {
    paddingLeft: theme.spacing(3),
    paddingRight: theme.spacing(3),
  },
}));

const AuthPageGrid = styled(AppBox)(({ theme }) => ({
  width: "100%",
  minWidth: 0,
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  gridTemplateAreas: '"intro" "card" "benefits"',
  gap: theme.spacing(2.5),
  [theme.breakpoints.up("sm")]: {
    gap: theme.spacing(3),
  },
  [theme.breakpoints.up("md")]: {
    gridTemplateColumns: "minmax(0, 1.08fr) minmax(24rem, 32rem)",
    gridTemplateAreas: '"aside card"',
    gap: theme.spacing(4),
    alignItems: "stretch",
  },
  [theme.breakpoints.up("lg")]: {
    gap: theme.spacing(5),
  },
}));

const AuthCardColumn = styled(AppBox)(({ theme }) => ({
  gridArea: "card",
  width: "100%",
  minWidth: 0,
  alignSelf: "center",
  [theme.breakpoints.up("md")]: {
    maxWidth: 512,
    justifySelf: "end",
  },
}));

export function AuthPageFrame({
  eyebrow,
  title,
  subtitle,
  icon,
  children,
  footer,
}: AuthPageFrameProps) {
  return (
    <PublicShell variant="auth">
      <AuthPageSurface component="section" aria-labelledby="auth-page-title">
        <AuthPageContainer maxWidth="lg">
          <AuthPageGrid>
            <AuthSidePanel />
            <AuthCardColumn>
              <AuthCardShell
                eyebrow={eyebrow}
                title={title}
                subtitle={subtitle}
                icon={icon}
                footer={footer}
              >
                {children}
              </AuthCardShell>
            </AuthCardColumn>
          </AuthPageGrid>
        </AuthPageContainer>
      </AuthPageSurface>
    </PublicShell>
  );
}
