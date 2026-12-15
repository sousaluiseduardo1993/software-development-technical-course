import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { APP_THEME_TOKENS } from "@/theme/tokens";

const PROJECT_ROOT = process.cwd();

describe("theme semantic tokens contract", () => {
  it("exposes mandatory token groups", () => {
    expect(APP_THEME_TOKENS).toMatchObject({
      responsive: expect.any(Object),
      semantic: expect.any(Object),
      surface: expect.any(Object),
      border: expect.any(Object),
      focus: expect.any(Object),
      density: expect.any(Object),
      spacing: expect.any(Object),
      touch: expect.any(Object),
      typographyTokens: expect.any(Object),
      action: expect.any(Object),
      interaction: expect.any(Object),
      component: expect.any(Object),
      states: expect.any(Object),
      public: expect.any(Object),
      dashboard: expect.any(Object),
    });
  });

  it("keeps responsive semantic aliases for mobile/tablet/desktop", () => {
    expect(APP_THEME_TOKENS.responsive).toMatchObject({
      breakpoints: {
        mobile: expect.any(String),
        tablet: expect.any(String),
        desktop: expect.any(String),
      },
    });
  });

  it("keeps semantic token groups for colors/states/typography/spacing/radius", () => {
    expect(APP_THEME_TOKENS.semantic).toEqual(
      expect.objectContaining({
        colors: expect.objectContaining({
          light: expect.objectContaining({
            primary: expect.any(String),
            secondary: expect.any(String),
            surface: expect.any(String),
            background: expect.any(String),
            border: expect.any(String),
            text: expect.objectContaining({
              primary: expect.any(String),
              secondary: expect.any(String),
              disabled: expect.any(String),
            }),
          }),
          dark: expect.objectContaining({
            primary: expect.any(String),
            secondary: expect.any(String),
            surface: expect.any(String),
            background: expect.any(String),
            border: expect.any(String),
            text: expect.objectContaining({
              primary: expect.any(String),
              secondary: expect.any(String),
              disabled: expect.any(String),
            }),
          }),
        }),
        states: expect.objectContaining({
          hover: expect.any(Object),
          active: expect.any(Object),
          disabled: expect.any(Object),
          info: expect.any(Object),
          success: expect.any(Object),
          warning: expect.any(Object),
          error: expect.any(Object),
          action: expect.any(Object),
          focus: expect.any(Object),
        }),
        typography: expect.objectContaining({
          scale: expect.objectContaining({
            h1: expect.any(Object),
            h2: expect.any(Object),
            h3: expect.any(Object),
            h4: expect.any(Object),
            h5: expect.any(Object),
            h6: expect.any(Object),
            body1: expect.any(Object),
            body2: expect.any(Object),
            body: expect.any(Object),
            caption: expect.any(Object),
            label: expect.any(Object),
            button: expect.any(Object),
          }),
          aliases: expect.objectContaining({
            body: "body1",
            caption: "caption",
            label: "label",
          }),
        }),
        spacing: expect.objectContaining({
          baseUnit: expect.any(Number),
          scale: expect.any(Object),
        }),
        radius: expect.objectContaining({
          scale: expect.any(Object),
        }),
      })
    );
  });

  it("keeps official spacing/radius/elevation scales from design system", () => {
    expect(APP_THEME_TOKENS.semantic.spacing.baseUnit).toBe(4);
    expect(APP_THEME_TOKENS.semantic.spacing.scale).toEqual(
      expect.objectContaining({
        xxs: 4,
        xs: 8,
        sm: 12,
        md: 16,
        lg: 24,
        xl: 32,
      })
    );

    expect(APP_THEME_TOKENS.semantic.radius.scale).toEqual(
      expect.objectContaining({
        sm: expect.any(Number),
        md: expect.any(Number),
        lg: expect.any(Number),
        xl: expect.any(Number),
      })
    );

    expect(APP_THEME_TOKENS.surface.elevation).toEqual(
      expect.objectContaining({
        level0: expect.any(String),
        level1: expect.any(String),
        level2: expect.any(String),
        level3: expect.any(String),
      })
    );
  });

  it("keeps complete density contract including comfortable", () => {
    expect(APP_THEME_TOKENS.density.default).toBe("standard");
    expect(APP_THEME_TOKENS.density.standard).toMatchObject({
      buttonSize: expect.any(String),
      textFieldSize: expect.any(String),
      toolbarVariant: expect.any(String),
      spacingScale: expect.any(Number),
    });
    expect(APP_THEME_TOKENS.density.compact).toMatchObject({
      buttonSize: expect.any(String),
      textFieldSize: expect.any(String),
      toolbarVariant: expect.any(String),
      spacingScale: expect.any(Number),
    });
    expect(APP_THEME_TOKENS.density.comfortable).toMatchObject({
      buttonSize: expect.any(String),
      textFieldSize: expect.any(String),
      toolbarVariant: expect.any(String),
      spacingScale: expect.any(Number),
    });
  });

  it("keeps semantic state contract for button/textField/card/alert/dialog", () => {
    expect(APP_THEME_TOKENS.component).toEqual(
      expect.objectContaining({
        button: expect.objectContaining({
          radius: expect.any(Number),
          minHeight: expect.any(Number),
          transition: expect.any(String),
          state: expect.objectContaining({
            containedShadowOpacity: expect.any(Number),
            containedShadowOpacityHover: expect.any(Number),
            textHoverOpacity: expect.any(Number),
          }),
        }),
        input: expect.objectContaining({
          radius: expect.any(Number),
          borderWidthFocus: expect.any(Number),
          transition: expect.any(String),
          state: expect.objectContaining({
            backgroundOpacity: expect.any(Number),
            borderOpacity: expect.any(Number),
          }),
        }),
        card: expect.objectContaining({
          radiusDesktop: expect.any(Number),
          radiusMobile: expect.any(Number),
          state: expect.objectContaining({
            borderOpacity: expect.any(Number),
            shadowOpacityLight: expect.any(Number),
            shadowOpacityDark: expect.any(Number),
          }),
        }),
        alert: expect.objectContaining({
          radius: expect.any(Number),
          borderOpacity: expect.any(Number),
          backgroundOpacity: expect.any(Number),
        }),
        dialog: expect.objectContaining({
          radiusDesktop: expect.any(Number),
          radiusMobile: expect.any(Number),
          state: expect.objectContaining({
            maxHeight: expect.any(String),
            mobileMaxHeight: expect.any(String),
          }),
        }),
        textField: expect.objectContaining({
          defaultVariant: expect.any(String),
          helperMarginTop: expect.any(Number),
        }),
      })
    );
  });

  it("keeps semantic action contract for primary/secondary/destructive/quiet", () => {
    expect(APP_THEME_TOKENS.action).toEqual(
      expect.objectContaining({
        primary: expect.objectContaining({
          variant: expect.any(String),
          color: expect.any(String),
        }),
        secondary: expect.objectContaining({
          variant: expect.any(String),
          color: expect.any(String),
        }),
        destructive: expect.objectContaining({
          variant: expect.any(String),
          color: expect.any(String),
        }),
        quiet: expect.objectContaining({ variant: expect.any(String), color: expect.any(String) }),
      })
    );
  });

  it("keeps state surfaces minimum shape for loading/error/empty wrappers", () => {
    expect(APP_THEME_TOKENS.states).toEqual(
      expect.objectContaining({
        feedback: expect.objectContaining({
          loading: "loading",
          error: "error",
          success: "success",
          empty: "empty",
        }),
        tableSurface: expect.objectContaining({
          minHeight: expect.any(Number),
          padding: expect.any(Number),
        }),
        cardSurface: expect.objectContaining({
          minHeight: expect.any(Number),
          padding: expect.any(Number),
        }),
        pageSurface: expect.objectContaining({
          minHeight: expect.anything(),
          padding: expect.any(Number),
        }),
      })
    );
  });

  it("consumes semantic action tokens in the ui/system action contract", () => {
    const source = fs.readFileSync(
      path.resolve(PROJECT_ROOT, "src/shared/ui/system/ActionButton.tsx"),
      "utf8"
    );

    expect(source).toContain("tokens.action");
    expect(source).toContain("resolveActionRole");
    expect(source).toContain("data-app-action");
  });

  it("consumes typography semantic tokens in theme typography setup", () => {
    const source = fs.readFileSync(
      path.resolve(PROJECT_ROOT, "src/theme/createAppTheme.ts"),
      "utf8"
    );

    expect(source).toContain("APP_THEME_TOKENS.semantic.typography.scale");
    expect(source).toContain("semanticTypographyScale");
    expect(source).toContain("APP_THEME_TOKENS.typographyTokens.overline");
    expect(source).toContain("APP_THEME_TOKENS.typographyTokens.label");
  });

  it("keeps dashboard route styling scoped by semantic classes, not #view ids", () => {
    const source = fs.readFileSync(
      path.resolve(PROJECT_ROOT, "src/theme/createGlobalStyles.ts"),
      "utf8"
    );

    expect(source.includes("#view-")).toBe(false);
    expect(source).toContain(".dashboard-account-page");
    expect(source).toContain(".dashboard-view-admin");
    expect(source).toContain(".dashboard-view-hydration");
  });

  it("maps DataCard layout contracts to semantic card variants", () => {
    const source = fs.readFileSync(
      path.resolve(PROJECT_ROOT, "src/shared/ui/system/DataCard.tsx"),
      "utf8"
    );

    expect(source).toContain("resolveLayoutVariant");
    expect(source).toContain("dashboardPanel");
    expect(source).toContain("dashboardKpi");
    expect(source).toContain("dashboardCompact");
    expect(source).toContain("data-app-layout");
  });

  it("keeps MuiCard dashboard variants declared in component overrides", () => {
    const source = fs.readFileSync(
      path.resolve(PROJECT_ROOT, "src/theme/componentOverrides.ts"),
      "utf8"
    );

    expect(source).toContain('variant: "dashboardPanel"');
    expect(source).toContain('variant: "dashboardKpi"');
    expect(source).toContain('variant: "dashboardCompact"');
  });

  it("keeps official variants for Button/TextField/Alert/Dialog in component overrides", () => {
    const overridesSource = fs.readFileSync(
      path.resolve(PROJECT_ROOT, "src/theme/componentOverrides.ts"),
      "utf8"
    );
    const dialogSource = fs.readFileSync(
      path.resolve(PROJECT_ROOT, "src/shared/ui/system/FormDialog.tsx"),
      "utf8"
    );

    expect(overridesSource).toContain('props: { variant: "contained", size: "small" }');
    expect(overridesSource).toContain('props: { size: "small" }');
    expect(overridesSource).toContain('props: { color: "error" }');
    expect(overridesSource).toContain('props: { severity: "error" }');
    expect(dialogSource).toContain("data-dialog-intent");
  });

  it("consumes feedback state tokens across loading/error/empty system states", () => {
    const files = [
      "src/shared/ui/system/EmptyState.tsx",
      "src/shared/ui/system/LoadingState.tsx",
      "src/shared/ui/system/ErrorState.tsx",
      "src/shared/ui/system/FormLayout.tsx",
    ];

    const violations: string[] = [];

    for (const relativePath of files) {
      const source = fs.readFileSync(path.resolve(PROJECT_ROOT, relativePath), "utf8");

      if (!source.includes("data-feedback-state")) {
        violations.push(`${relativePath}: missing data-feedback-state`);
      }
      if (!/states\.feedback/.test(source)) {
        violations.push(`${relativePath}: missing tokens.states.feedback consumption`);
      }
    }

    expect(violations).toEqual([]);
  });

  it("exposes dashboard semantic matrix for card/panel/dialog in light and dark", () => {
    expect(APP_THEME_TOKENS.dashboard.semantic).toEqual(
      expect.objectContaining({
        surfaces: expect.objectContaining({
          card: expect.objectContaining({
            light: expect.any(Object),
            dark: expect.any(Object),
          }),
          panel: expect.objectContaining({
            light: expect.any(Object),
            dark: expect.any(Object),
          }),
          dialog: expect.objectContaining({
            light: expect.any(Object),
            dark: expect.any(Object),
          }),
        }),
        emphasis: expect.objectContaining({
          kpiLightMix: expect.any(Number),
          kpiDarkMix: expect.any(Number),
        }),
      })
    );
  });
});

