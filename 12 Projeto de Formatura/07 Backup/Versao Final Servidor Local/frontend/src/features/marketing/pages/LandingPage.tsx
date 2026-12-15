import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { AppBox } from "@/shared/components";
import { LandingFeatureSection } from "@/features/marketing/pages/landing/components/LandingFeatureSection";
import { LandingFinalCta } from "@/features/marketing/pages/landing/components/LandingFinalCta";
import { LandingHero } from "@/features/marketing/pages/landing/components/LandingHero";
import { LandingPricingSection } from "@/features/marketing/pages/landing/components/LandingPricingSection";
import { LandingRoutineGrid } from "@/features/marketing/pages/landing/components/LandingRoutineGrid";
import { LandingValueGrid } from "@/features/marketing/pages/landing/components/LandingValueGrid";
import { landingFeatures } from "@/features/marketing/pages/landing/landingContent";
import { PublicShell } from "@/shared/ui/public/PublicShell";
import {
  getLandingSectionFromHash,
  scrollToLandingSection,
} from "@/shared/navigation/publicNavigation";

export function LandingPage() {
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) return;

    window.requestAnimationFrame(() => {
      const sectionId = getLandingSectionFromHash(location.hash);
      scrollToLandingSection(sectionId || "inicio");
    });
  }, [location.hash]);

  return (
    <PublicShell variant="landing">
      <AppBox>
        <LandingHero />
        <LandingValueGrid />
        {landingFeatures.map((feature) => (
          <LandingFeatureSection key={feature.id} feature={feature} />
        ))}
        <LandingRoutineGrid />
        <LandingPricingSection />
        <LandingFinalCta />
      </AppBox>
    </PublicShell>
  );
}
