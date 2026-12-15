import { Divider, Paper, Stack, Typography } from "@/shared/ui/mui";
import { styled } from "@/shared/ui/mui/styles";
import { AppBox } from "@/shared/components";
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
import type { LandingFeature } from "@/features/marketing/pages/landing/landingContent";
import { getPublicMarketingUi, getPublicUi } from "@/shared/ui/public/publicUi";

type LandingFeatureSectionProps = {
  feature: LandingFeature;
};

const FeatureLayout = styled(AppBox, {
  shouldForwardProp: (prop) => prop !== "reverse",
})<{ reverse: boolean }>(({ theme, reverse }) => ({
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  gridTemplateAreas: '"copy" "media"',
  alignItems: "center",
  gap: theme.spacing(4),
  [theme.breakpoints.up("md")]: {
    gridTemplateColumns: "minmax(280px, 0.82fr) minmax(0, 1.18fr)",
    gridTemplateAreas: reverse ? '"media copy"' : '"copy media"',
    gap: theme.spacing(5),
  },
  [theme.breakpoints.up("lg")]: {
    gap: theme.spacing(7),
  },
}));

const FeatureCopy = styled(Stack)(({ theme }) => ({
  gridArea: "copy",
  gap: theme.spacing(2),
  minWidth: 0,
}));

const FeatureHeading = styled(LandingHeading)({
  maxWidth: 640,
});

const FeatureTitle = styled(LandingTitle)({
  maxWidth: "17ch",
});

const FeatureDivider = styled(Divider)(({ theme }) => ({
  borderColor: getPublicUi(theme).borderColor.subtle,
}));

const BenefitList = styled(Stack)(({ theme }) => ({
  gap: theme.spacing(1.15),
}));

const BenefitItem = styled(Paper)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  gap: theme.spacing(1.25),
  minHeight: 48,
  padding: theme.spacing(1, 1.25),
  border: "1px solid",
  borderColor: getPublicUi(theme).borderColor.subtle,
  borderRadius: getPublicUi(theme).radius.md,
  backgroundColor: getPublicMarketingUi(theme).surface?.benefitBackground,
  boxShadow: "none",
}));

const BenefitIcon = styled(LandingIcon)(({ theme }) => ({
  width: 28,
  height: 28,
  padding: theme.spacing(0.55),
  flexShrink: 0,
  borderRadius: "50%",
  color: "var(--mui-palette-primary-dark)",
  backgroundColor:
    "color-mix(in srgb, var(--mui-palette-primary-main) 14%, var(--mui-palette-background-paper))",
}));

const FeatureMediaSlot = styled(AppBox, {
  shouldForwardProp: (prop) => prop !== "compactDesktop",
})<{ compactDesktop: boolean }>(({ theme, compactDesktop }) => ({
  gridArea: "media",
  minWidth: 0,
  width: "100%",
  [theme.breakpoints.up("md")]: compactDesktop
    ? {
        display: "grid",
        placeItems: "center",
      }
    : {},
}));

const FeatureMediaStage = styled(Paper, {
  shouldForwardProp: (prop) => prop !== "hasSecondary" && prop !== "compactDesktop",
})<{ hasSecondary: boolean; compactDesktop: boolean }>(
  ({ theme, hasSecondary, compactDesktop }) => ({
  position: "relative",
  minWidth: 0,
  width: "100%",
  display: "flex",
  flexDirection: "column",
  gap: theme.spacing(1.5),
  padding: theme.spacing(1),
  borderRadius: getPublicUi(theme).radius.xl,
  border: "1px solid",
  borderColor: getPublicUi(theme).borderColor.soft,
  background: getPublicMarketingUi(theme).feature?.stageBackground,
  boxShadow: getPublicMarketingUi(theme).feature?.stageShadow,
  [theme.breakpoints.up("sm")]: {
    padding: theme.spacing(1.4),
  },
  [theme.breakpoints.up("md")]: {
    display: "block",
    width: compactDesktop ? "min(100%, 675px)" : "100%",
    paddingBottom: hasSecondary ? theme.spacing(7) : theme.spacing(1.4),
  },
}));

const FeaturePrimaryFrame = styled(AppBox, {
  shouldForwardProp: (prop) => prop !== "hasSecondary",
})<{ hasSecondary: boolean }>(({ theme, hasSecondary }) => ({
  width: "100%",
  overflow: "hidden",
  borderRadius: getPublicUi(theme).radius.lg,
  backgroundColor: "var(--mui-palette-background-paper)",
  [theme.breakpoints.up("md")]: {
    width: hasSecondary ? "88%" : "100%",
  },
}));

const FeatureImage = styled("img", {
  shouldForwardProp: (prop) => prop !== "preserveFullImage",
})<{ preserveFullImage?: boolean }>(({ preserveFullImage = false }) => ({
  display: "block",
  width: "100%",
  height: "auto",
  maxWidth: "100%",
  objectFit: preserveFullImage ? "contain" : "cover",
}));

const FeatureSecondaryFrame = styled(AppBox, {
  shouldForwardProp: (prop) => prop !== "square",
})<{ square: boolean }>(({ theme, square }) => ({
  position: "static",
  width: "100%",
  overflow: "hidden",
  borderRadius: getPublicUi(theme).radius.lg,
  border: "1px solid",
  borderColor: getPublicUi(theme).borderColor.soft,
  backgroundColor: "var(--mui-palette-background-paper)",
  boxShadow: getPublicMarketingUi(theme).feature?.secondaryShadow,
  [theme.breakpoints.up("md")]: {
    position: "absolute",
    right: theme.spacing(1.5),
    bottom: theme.spacing(1.5),
    width: square ? "38%" : "52%",
  },
}));

function getFeatureIcon(featureId: LandingFeature["id"]) {
  if (featureId === "alimentacao") return "meals" as const;
  if (featureId === "exercicio") return "workouts" as const;
  return "hydration" as const;
}

export function LandingFeatureSection({ feature }: LandingFeatureSectionProps) {
  const [primaryImage, secondaryImage] = feature.images;
  const hasSecondary = Boolean(secondaryImage);
  const isSecondarySquare = Boolean(
    secondaryImage && secondaryImage.width === secondaryImage.height
  );
  const compactDesktop = feature.id === "hidrata";
  const titleId = `landing-${feature.id}-title`;

  return (
    <LandingSection
      component="section"
      id={feature.id}
      tone={feature.reverse ? "soft" : "default"}
      aria-labelledby={titleId}
    >
      <LandingContainer maxWidth="lg" layout="public">
        <FeatureLayout reverse={Boolean(feature.reverse)}>
          <FeatureCopy>
            <LandingIconTile>
              <LandingIcon icon={getFeatureIcon(feature.id)} />
            </LandingIconTile>
            <FeatureHeading>
              <LandingEyebrow label={feature.eyebrow} variant="outlined" />
              <FeatureTitle id={titleId} as="h2" variant="h3">
                {feature.title}
              </FeatureTitle>
              <LandingDescription color="text.secondary">
                {feature.description}
              </LandingDescription>
            </FeatureHeading>
            <FeatureDivider />
            <BenefitList aria-label={`Benefícios de ${feature.title}`}>
              {feature.benefits.map((benefit) => (
                <BenefitItem key={benefit} elevation={0}>
                  <BenefitIcon icon="habits" aria-hidden="true" />
                  <Typography fontWeight={700}>{benefit}</Typography>
                </BenefitItem>
              ))}
            </BenefitList>
          </FeatureCopy>

          <FeatureMediaSlot compactDesktop={compactDesktop}>
            <FeatureMediaStage
              hasSecondary={hasSecondary}
              compactDesktop={compactDesktop}
              elevation={0}
            >
              <FeaturePrimaryFrame hasSecondary={hasSecondary}>
                <FeatureImage
                  src={primaryImage.src}
                  alt={primaryImage.alt}
                  loading="lazy"
                  fetchPriority="low"
                  decoding="async"
                  width={primaryImage.width}
                  height={primaryImage.height}
                  preserveFullImage={compactDesktop}
                  sizes={
                    compactDesktop
                      ? "(max-width: 899px) 94vw, 675px"
                      : "(max-width: 899px) 94vw, (max-width: 1199px) 54vw, 680px"
                  }
                />
              </FeaturePrimaryFrame>
              {secondaryImage ? (
                <FeatureSecondaryFrame square={isSecondarySquare}>
                  <FeatureImage
                    src={secondaryImage.src}
                    alt={secondaryImage.alt}
                    loading="lazy"
                    fetchPriority="low"
                    decoding="async"
                    width={secondaryImage.width}
                    height={secondaryImage.height}
                    sizes="(max-width: 899px) 94vw, 320px"
                  />
                </FeatureSecondaryFrame>
              ) : null}
            </FeatureMediaStage>
          </FeatureMediaSlot>
        </FeatureLayout>
      </LandingContainer>
    </LandingSection>
  );
}
