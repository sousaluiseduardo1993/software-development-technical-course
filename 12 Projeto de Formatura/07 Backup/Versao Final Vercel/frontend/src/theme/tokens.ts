import {
  SEMANTIC_COLOR_TOKENS,
  SEMANTIC_RADIUS_SCALE,
  SEMANTIC_SPACING_SCALE,
  SEMANTIC_STATE_TOKENS,
  SEMANTIC_TYPOGRAPHY_SCALE,
} from "@/theme/tokensDomains/semantic";

const DASHBOARD_LIGHT_COLORS = SEMANTIC_COLOR_TOKENS.light.dashboard;
const DASHBOARD_DARK_COLORS = SEMANTIC_COLOR_TOKENS.dark.dashboard;

const createDarkSurfaceShadow = (y: number, blur: number, opacity: number) =>
  `0 ${y}px ${blur}px color-mix(in srgb, var(--mui-palette-common-black) ${opacity}%, transparent)`;

export const APP_THEME_TOKENS = Object.freeze({
  responsive: Object.freeze({
    publicDrawerDown: "md",
    dashboardNavDown: "md",
    entityDesktopUp: "md",
    dialogFullscreenDown: "sm",
    dashboardQuickActionsTinyQuery: "(max-width:360px), (max-height:640px)",
    breakpoints: Object.freeze({
      mobile: "xs",
      tablet: "sm",
      desktop: "md",
    }),
  }),
  semantic: Object.freeze({
    colors: SEMANTIC_COLOR_TOKENS,
    states: SEMANTIC_STATE_TOKENS,
    typography: Object.freeze({
      scale: SEMANTIC_TYPOGRAPHY_SCALE,
      aliases: Object.freeze({
        body: "body1",
        caption: "caption",
        label: "label",
      }),
    }),
    spacing: SEMANTIC_SPACING_SCALE,
    radius: SEMANTIC_RADIUS_SCALE,
    contexts: Object.freeze({
      public: Object.freeze({
        shellMaxWidth: "lg",
        sectionGap: Object.freeze({
          compact: 1.25,
          standard: 1.75,
          comfortable: 2.25,
        }),
        ctaMinWidth: Object.freeze({
          mobile: 0,
          desktop: 164,
        }),
      }),
      dashboard: Object.freeze({
        shellMaxWidth: "xl",
        sectionGap: Object.freeze({
          compact: 1,
          standard: 1.75,
          comfortable: 2.25,
        }),
        fieldMinWidth: Object.freeze({
          compact: 184,
          standard: 220,
          comfortable: 248,
        }),
      }),
      feedback: Object.freeze({
        panelMaxWidth: "sm",
        sectionGap: Object.freeze({
          compact: 0.75,
          standard: 1,
          comfortable: 1.25,
        }),
      }),
    }),
  }),
  surface: Object.freeze({
    solidUntil: "md",
    elevation: Object.freeze({
      level0: "none",
      level1: "0 10px 24px #bdc8c0",
      level2: "0 16px 32px #9aa8bc",
      level3: "0 24px 44px #8796ac",
    }),
    interactive: Object.freeze({
      pageLight:
        "radial-gradient(1100px 520px at 104% -12%, #d7efe7 0%, #d7efe7 58%, #f7fafd 58%), radial-gradient(760px 420px at -10% -18%, #ffe8dc 0%, #ffe8dc 62%, #f7fafd 62%), linear-gradient(180deg, #f7fafd 0%, #edf2f9 42%, #e7eef8 100%)",
      pageDark:
        `linear-gradient(180deg, ${DASHBOARD_DARK_COLORS.page} 0%, color-mix(in srgb, ${DASHBOARD_DARK_COLORS.page} 92%, ${DASHBOARD_DARK_COLORS.surface}) 100%)`,
    }),
    card: Object.freeze({
      radius: 24,
      radiusMobile: 16,
    }),
  }),
  border: Object.freeze({
    width: Object.freeze({
      hairline: 1,
      strong: 2,
    }),
    radius: Object.freeze({
      sm: SEMANTIC_RADIUS_SCALE.scale.sm,
      md: SEMANTIC_RADIUS_SCALE.scale.md,
      lg: SEMANTIC_RADIUS_SCALE.scale.lg,
      xl: SEMANTIC_RADIUS_SCALE.scale.xl,
      panel: SEMANTIC_RADIUS_SCALE.scale.panel,
      pill: SEMANTIC_RADIUS_SCALE.scale.pill,
    }),
  }),
  focus: Object.freeze({
    ringWidth: SEMANTIC_STATE_TOKENS.focus.ringWidth,
    softRingWidth: SEMANTIC_STATE_TOKENS.focus.softRingWidth,
    outlineOffset: SEMANTIC_STATE_TOKENS.focus.outlineOffset,
    ringOpacity: SEMANTIC_STATE_TOKENS.focus.ringOpacity,
    ringOpacityDark: SEMANTIC_STATE_TOKENS.focus.ringOpacityDark,
  }),
  density: Object.freeze({
    default: "standard",
    standard: Object.freeze({
      buttonSize: "medium",
      textFieldSize: "small",
      toolbarVariant: "regular",
      listDense: false,
      spacingScale: 1,
    }),
    compact: Object.freeze({
      buttonSize: "small",
      textFieldSize: "small",
      toolbarVariant: "dense",
      listDense: true,
      spacingScale: 0.8,
    }),
    comfortable: Object.freeze({
      buttonSize: "medium",
      textFieldSize: "medium",
      toolbarVariant: "regular",
      listDense: false,
      spacingScale: 1.2,
    }),
  }),
  spacing: Object.freeze({
    micro: SEMANTIC_SPACING_SCALE.scale.xxs / 8,
    compact: SEMANTIC_SPACING_SCALE.scale.xs / 8,
    comfortable: SEMANTIC_SPACING_SCALE.scale.sm / 8,
    roomy: SEMANTIC_SPACING_SCALE.scale.md / 8,
    spacious: SEMANTIC_SPACING_SCALE.scale.lg / 8,
  }),
  rhythm: Object.freeze({
    controls: Object.freeze({
      compact: 40,
      standard: 44,
      comfortable: 48,
      tab: Object.freeze({
        compact: 38,
        standard: 40,
        comfortable: 44,
      }),
    }),
    spacing: Object.freeze({
      pageGap: Object.freeze({
        compact: 1,
        standard: 1.75,
        comfortable: 2.25,
      }),
      sectionGap: Object.freeze({
        compact: 1,
        standard: 1.75,
        comfortable: 2.25,
      }),
      toolbarGap: Object.freeze({
        compact: 0.75,
        standard: 1,
        comfortable: 1.25,
      }),
      filterGap: Object.freeze({
        compact: 1,
        standard: 1.5,
        comfortable: 1.75,
      }),
      formGap: Object.freeze({
        compact: 1,
        standard: 1.5,
        comfortable: 2,
      }),
      mobileActionsGap: Object.freeze({
        compact: 0.65,
        standard: 0.8,
        comfortable: 1,
      }),
      cardPadding: Object.freeze({
        compact: 1.5,
        standard: 2,
        comfortable: 2.5,
      }),
    }),
    dialog: Object.freeze({
      contentGap: 1.25,
      contentPaddingInline: Object.freeze({
        mobile: 2,
        desktop: 3,
      }),
      contentPaddingTop: Object.freeze({
        mobile: 0.75,
        desktop: 0.5,
      }),
      contentPaddingBottom: Object.freeze({
        mobile: 2,
        desktop: 2.5,
      }),
      actionsPaddingInline: Object.freeze({
        mobile: 2,
        desktop: 3,
      }),
      actionsPaddingBlock: 1.25,
      actionGap: 1,
      contentMaxHeight: Object.freeze({
        desktop: "min(74dvh, 700px)",
        mobile: "calc(100dvh - 164px)",
      }),
    }),
  }),
  touch: Object.freeze({
    minTarget: 44,
    compactTarget: 40,
  }),
  typographyTokens: Object.freeze({
    overline: Object.freeze({
      fontSize: "0.72rem",
      letterSpacing: "0.12em",
      fontWeight: 800,
      textTransform: "uppercase",
    }),
    label: Object.freeze({
      fontSize: SEMANTIC_TYPOGRAPHY_SCALE.label.fontSize,
      lineHeight: SEMANTIC_TYPOGRAPHY_SCALE.label.lineHeight,
      fontWeight: SEMANTIC_TYPOGRAPHY_SCALE.label.fontWeight,
    }),
  }),
  action: Object.freeze({
    primary: Object.freeze({ variant: "contained", color: "primary" }),
    secondary: Object.freeze({ variant: "contained", color: "secondary" }),
    destructive: Object.freeze({ variant: "outlined", color: "error" }),
    quiet: Object.freeze({ variant: "text", color: "inherit" }),
  }),
  interaction: Object.freeze({
    hoverLiftPx: 2,
    activeScale: SEMANTIC_STATE_TOKENS.active.scale,
    transitionFast: "0.2s ease",
    transitionStandard: "0.24s ease",
  }),
  component: Object.freeze({
    button: Object.freeze({
      radius: 14,
      minHeight: 44,
      transition:
        "transform 0.2s cubic-bezier(0.2, 0.8, 0.2, 1), background-color 0.24s ease, border-color 0.24s ease, box-shadow 0.24s ease",
      state: Object.freeze({
        containedShadowOpacity: 0.3,
        containedShadowOpacityHover: 0.34,
        containedShadowOpacityDark: 0.22,
        containedShadowOpacityHoverDark: 0.28,
        outlinedBackgroundOpacity: 0.86,
        outlinedBackgroundOpacityDark: 0.54,
        textHoverOpacity: 0.11,
        textHoverOpacityDark: 0.24,
      }),
    }),
    input: Object.freeze({
      radius: 14,
      borderWidthFocus: 2,
      transition: "background-color 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease",
      state: Object.freeze({
        backgroundOpacity: 0.9,
        backgroundOpacityDark: 0.62,
        borderOpacity: 0.92,
        borderHoverOpacity: 0.68,
      }),
    }),
    dialog: Object.freeze({
      radiusDesktop: 22,
      radiusMobile: 16,
      state: Object.freeze({
        maxHeight: "min(92dvh, 960px)",
        mobileMaxHeight: "100dvh",
      }),
    }),
    card: Object.freeze({
      radiusDesktop: 24,
      radiusMobile: 16,
      state: Object.freeze({
        borderOpacity: 0.92,
        shadowOpacityLight: 0.14,
        shadowOpacityDark: 0.24,
      }),
    }),
    alert: Object.freeze({
      radius: 14,
      borderOpacity: 0.9,
      backgroundOpacity: 0.94,
      backgroundOpacityDark: 0.66,
    }),
    textField: Object.freeze({
      defaultVariant: "outlined",
      helperMarginTop: 0.5,
    }),
    tabs: Object.freeze({
      indicatorHeight: 3,
      tabMinHeight: 40,
      scrollerPaddingInline: 0.5,
      scrollerScrollPaddingInline: 1.5,
      listGap: 0.75,
    }),
    dataGrid: Object.freeze({
      overlayHeight: 172,
      toolbarGap: 1,
      toolbarPaddingBlock: 0.75,
    }),
    progress: Object.freeze({
      trackHeight: 9,
      radius: 999,
    }),
  }),
  public: Object.freeze({
    headerOffset: Object.freeze({ xs: 88, md: 94 }),
    sectionScrollMarginTop: Object.freeze({ xs: "102px", md: "116px" }),
    spacing: Object.freeze({
      heroPt: Object.freeze({ xs: 1.5, md: 2 }),
      heroPb: Object.freeze({ xs: 9, md: 12 }),
      sectionY: Object.freeze({ xs: 7, md: 9 }),
      sectionYCompact: Object.freeze({ xs: 6, md: 8 }),
      authY: Object.freeze({ xs: 5, md: 8 }),
    }),
    radius: Object.freeze({
      square: 0,
      sm: 10,
      md: 12,
      lg: 14,
      xl: 16,
      pill: 999,
    }),
    borderColor: Object.freeze({
      soft: "#c3d0c7",
      strong: "#95ac9e",
      subtle: "#d7e0db",
    }),
    shadow: Object.freeze({
      header: "0 10px 24px #bdc8c0",
      card: "0 16px 34px #a5b3c3",
      cardHover: "0 22px 44px #8f9fb1",
      floating: "0 24px 46px #8a9db3",
      brand: "0 10px 20px #d4dce7",
      brandHover: "0 12px 22px #c2ccd8",
      avatar: "0 8px 14px #adb8c7",
      authCta: "0 12px 24px #8eb7a7",
      footerInset: "inset 0 1px 0 #ffffff",
    }),
    surface: Object.freeze({
      pageDesktop: "linear-gradient(180deg, #f9fbff 0%, #f1f5fb 44%, #eaf0f8 100%)",
      pageSolid: "#eef3f9",
      headerDesktop: "linear-gradient(170deg, #fffdf8, #f6f2eb)",
      headerSolid: "#fffdf8",
      brandDesktop: "linear-gradient(136deg, #fffefb, #f1eadf)",
      brandSolid: "#fffdf8",
      drawerSolid: "#fffdf8",
      heroDesktop:
        "linear-gradient(146deg, color-mix(in srgb, var(--mui-palette-background-paper) 94%, #f6fbf9), color-mix(in srgb, var(--mui-palette-background-paper) 88%, #e8f5ef))",
      heroSolid: "var(--mui-palette-background-paper)",
      authCardDesktop:
        "linear-gradient(165deg, color-mix(in srgb, var(--mui-palette-background-paper) 95%, #ffffff), color-mix(in srgb, var(--mui-palette-background-paper) 86%, #e8f4ee))",
      authCardSolid: "var(--mui-palette-background-paper)",
      footerDesktop:
        "linear-gradient(134deg, color-mix(in srgb, var(--mui-palette-background-paper) 95%, #ffffff), color-mix(in srgb, var(--mui-palette-background-paper) 88%, #e5f1ea))",
      footerSolid: "var(--mui-palette-background-paper)",
    }),
    transition: Object.freeze({
      smooth: "transform 0.24s ease, box-shadow 0.24s ease, border-color 0.24s ease",
      scale: "transform 0.3s ease",
    }),
    marketing: Object.freeze({
      shell: Object.freeze({
        pageSolid: "#f4f8f5",
        pageBackground:
          "linear-gradient(180deg, #f8fbf9 0%, #f2f7f4 44%, #edf5f1 100%)",
        headerBackground:
          "linear-gradient(180deg, color-mix(in srgb, var(--mui-palette-background-paper) 94%, transparent), color-mix(in srgb, var(--mui-palette-background-paper) 88%, #eef9f4))",
        headerShadow:
          "0 10px 30px color-mix(in srgb, var(--mui-palette-common-black) 9%, transparent)",
        footerBackground:
          "linear-gradient(145deg, color-mix(in srgb, var(--mui-palette-background-paper) 97%, #ffffff), color-mix(in srgb, var(--mui-palette-background-paper) 86%, #e4f4ec))",
        footerShadow:
          "inset 0 1px 0 color-mix(in srgb, var(--mui-palette-common-white) 82%, transparent)",
      }),
      section: Object.freeze({
        softBackground:
          "linear-gradient(180deg, color-mix(in srgb, var(--mui-palette-background-paper) 97%, #f5fbf8), color-mix(in srgb, var(--mui-palette-background-paper) 91%, #eaf6f0))",
      }),
      surface: Object.freeze({
        chipBackground:
          "color-mix(in srgb, var(--mui-palette-primary-main) 8%, var(--mui-palette-background-paper))",
        iconBackground:
          "linear-gradient(145deg, color-mix(in srgb, var(--mui-palette-primary-main) 16%, var(--mui-palette-background-paper)), color-mix(in srgb, var(--mui-palette-primary-main) 7%, var(--mui-palette-background-paper)))",
        cardBackground:
          "linear-gradient(150deg, color-mix(in srgb, var(--mui-palette-background-paper) 98%, #ffffff), color-mix(in srgb, var(--mui-palette-background-paper) 91%, #e8f4ee))",
        benefitBackground:
          "color-mix(in srgb, var(--mui-palette-background-paper) 94%, #edf8f2)",
        glassBackground:
          "linear-gradient(145deg, color-mix(in srgb, var(--mui-palette-background-paper) 92%, transparent), color-mix(in srgb, var(--mui-palette-background-paper) 84%, #e9f5ef))",
        cardShadow:
          "0 12px 30px color-mix(in srgb, var(--mui-palette-common-black) 8%, transparent)",
        cardHoverShadow:
          "0 18px 38px color-mix(in srgb, var(--mui-palette-common-black) 12%, transparent)",
        floatingShadow:
          "0 16px 32px color-mix(in srgb, var(--mui-palette-common-black) 14%, transparent)",
      }),
      hero: Object.freeze({
        background:
          "radial-gradient(circle at 82% 18%, color-mix(in srgb, var(--mui-palette-primary-main) 14%, transparent), transparent 32%), linear-gradient(150deg, #fffefb 0%, #f5faf7 48%, #edf7f2 100%)",
        glowTop:
          "linear-gradient(135deg, color-mix(in srgb, var(--mui-palette-primary-main) 26%, #f5fff9), color-mix(in srgb, var(--mui-palette-primary-main) 7%, transparent))",
        glowBottom:
          "linear-gradient(135deg, color-mix(in srgb, var(--mui-palette-secondary-main) 13%, transparent), color-mix(in srgb, var(--mui-palette-primary-main) 10%, transparent))",
        mediaShadow:
          "0 24px 52px color-mix(in srgb, var(--mui-palette-common-black) 16%, transparent)",
      }),
      feature: Object.freeze({
        stageBackground:
          "linear-gradient(145deg, color-mix(in srgb, var(--mui-palette-background-paper) 96%, #ffffff), color-mix(in srgb, var(--mui-palette-background-paper) 86%, #e4f2eb))",
        stageShadow:
          "0 18px 42px color-mix(in srgb, var(--mui-palette-common-black) 11%, transparent)",
        secondaryShadow:
          "0 16px 34px color-mix(in srgb, var(--mui-palette-common-black) 18%, transparent)",
      }),
      plans: Object.freeze({
        cardDefault:
          "linear-gradient(155deg, color-mix(in srgb, var(--mui-palette-background-paper) 98%, #ffffff), color-mix(in srgb, var(--mui-palette-background-paper) 91%, #edf5f1))",
        cardHighlight:
          "linear-gradient(155deg, color-mix(in srgb, var(--mui-palette-background-paper) 96%, #effaf5), color-mix(in srgb, var(--mui-palette-primary-main) 12%, var(--mui-palette-background-paper)))",
        highlightShadow:
          "0 22px 46px color-mix(in srgb, var(--mui-palette-primary-dark) 20%, transparent)",
      }),
      cta: Object.freeze({
        background:
          "linear-gradient(135deg, color-mix(in srgb, var(--mui-palette-background-paper) 94%, #ffffff), color-mix(in srgb, var(--mui-palette-primary-main) 14%, var(--mui-palette-background-paper)))",
        shadow:
          "0 20px 44px color-mix(in srgb, var(--mui-palette-common-black) 11%, transparent)",
        orb:
          "linear-gradient(135deg, color-mix(in srgb, var(--mui-palette-primary-main) 22%, transparent), color-mix(in srgb, var(--mui-palette-secondary-main) 10%, transparent))",
      }),
    }),
  }),
  dashboard: Object.freeze({
    layoutMaxWidth: "1760px",
    toolbarMinHeight: Object.freeze({ xs: "64px", sm: "68px", md: "74px" }),
    asideColumn: "minmax(280px, 336px)",
    ringSize: Object.freeze({
      desktop: "clamp(176px, 15vw, 208px)",
      tablet: "clamp(152px, 32vw, 178px)",
      mobile: "clamp(140px, 44vw, 162px)",
    }),
    shadow: Object.freeze({
      card: "none",
      cardHover: "none",
      darkCard: "none",
      darkCardHover: "none",
    }),
    surface: Object.freeze({
      shell: Object.freeze({
        light: DASHBOARD_LIGHT_COLORS.page,
        dark: DASHBOARD_DARK_COLORS.page,
      }),
      card: Object.freeze({
        lightStart: DASHBOARD_LIGHT_COLORS.card,
        lightEnd: DASHBOARD_LIGHT_COLORS.cardInner,
        darkStart: DASHBOARD_DARK_COLORS.card,
        darkEnd: DASHBOARD_DARK_COLORS.cardInner,
      }),
      panel: Object.freeze({
        lightStart: DASHBOARD_LIGHT_COLORS.panel,
        lightEnd: DASHBOARD_LIGHT_COLORS.cardInner,
        darkStart: DASHBOARD_DARK_COLORS.panel,
        darkEnd: DASHBOARD_DARK_COLORS.card,
      }),
      dialog: Object.freeze({
        lightStart: DASHBOARD_LIGHT_COLORS.card,
        lightEnd: DASHBOARD_LIGHT_COLORS.cardInner,
        darkStart: DASHBOARD_DARK_COLORS.panel,
        darkEnd: DASHBOARD_DARK_COLORS.card,
      }),
    }),
    border: Object.freeze({
      cardLight: DASHBOARD_LIGHT_COLORS.border,
      cardDark: DASHBOARD_DARK_COLORS.borderStrong,
      panelLight: DASHBOARD_LIGHT_COLORS.border,
      panelDark: DASHBOARD_DARK_COLORS.border,
      dialogLight: DASHBOARD_LIGHT_COLORS.border,
      dialogDark: DASHBOARD_DARK_COLORS.borderStrong,
    }),
    elevation: Object.freeze({
      cardLight: "none",
      cardHoverLight: "none",
      cardDark: "none",
      cardHoverDark: "none",
      dialogLight:
        "0 22px 52px color-mix(in srgb, var(--mui-palette-common-black) 20%, transparent)",
      dialogDark: createDarkSurfaceShadow(20, 46, 34),
    }),
    semantic: Object.freeze({
      colors: Object.freeze({
        light: DASHBOARD_LIGHT_COLORS,
        dark: DASHBOARD_DARK_COLORS,
      }),
      surfaces: Object.freeze({
        card: Object.freeze({
          light: Object.freeze({
            start: DASHBOARD_LIGHT_COLORS.card,
            end: DASHBOARD_LIGHT_COLORS.cardInner,
            border: DASHBOARD_LIGHT_COLORS.border,
            shadow: "none",
            hoverShadow: "none",
          }),
          dark: Object.freeze({
            start: DASHBOARD_DARK_COLORS.card,
            end: DASHBOARD_DARK_COLORS.cardInner,
            border: DASHBOARD_DARK_COLORS.borderStrong,
            shadow: "none",
            hoverShadow: "none",
          }),
        }),
        panel: Object.freeze({
          light: Object.freeze({
            start: DASHBOARD_LIGHT_COLORS.panel,
            end: DASHBOARD_LIGHT_COLORS.cardInner,
            border: DASHBOARD_LIGHT_COLORS.border,
            shadow:
              "0 12px 30px color-mix(in srgb, var(--mui-palette-common-black) 9%, transparent)",
            hoverShadow:
              "0 12px 30px color-mix(in srgb, var(--mui-palette-common-black) 9%, transparent)",
          }),
          dark: Object.freeze({
            start: DASHBOARD_DARK_COLORS.panel,
            end: DASHBOARD_DARK_COLORS.card,
            border: DASHBOARD_DARK_COLORS.border,
            shadow: createDarkSurfaceShadow(12, 30, 22),
            hoverShadow: createDarkSurfaceShadow(12, 30, 22),
          }),
        }),
        dialog: Object.freeze({
          light: Object.freeze({
            start: DASHBOARD_LIGHT_COLORS.card,
            end: DASHBOARD_LIGHT_COLORS.cardInner,
            border: DASHBOARD_LIGHT_COLORS.border,
            shadow:
              "0 22px 52px color-mix(in srgb, var(--mui-palette-common-black) 20%, transparent)",
            hoverShadow:
              "0 22px 52px color-mix(in srgb, var(--mui-palette-common-black) 20%, transparent)",
          }),
          dark: Object.freeze({
            start: DASHBOARD_DARK_COLORS.panel,
            end: DASHBOARD_DARK_COLORS.card,
            border: DASHBOARD_DARK_COLORS.borderStrong,
            shadow: createDarkSurfaceShadow(20, 46, 34),
            hoverShadow: createDarkSurfaceShadow(20, 46, 34),
          }),
        }),
      }),
      emphasis: Object.freeze({
        kpiLightMix: 18,
        kpiDarkMix: 24,
      }),
    }),
    component: Object.freeze({
      listItem: Object.freeze({
        radius: 14,
        gap: 1,
        paddingInline: 1.25,
        paddingBlock: 0.9,
      }),
      inlineForm: Object.freeze({
        minFieldWidth: 220,
      }),
      hydration: Object.freeze({
        ringInsetMin: 8,
        ringInsetMax: 11,
        stepButtonMinWidth: 72,
        actionsRailMaxWidth: 520,
        desktopButtonMinWidth: 170,
        desktopActionsGap: 12,
        desktopColumnGap: 28,
      }),
      mobileInlineAction: Object.freeze({
        minHeight: 36,
      }),
      admin: Object.freeze({
        tableMinWidth: 680,
      }),
    }),
    rhythm: Object.freeze({
      sectionGap: Object.freeze({
        compact: 1,
        standard: 1.5,
        comfortable: 2,
      }),
      cardPadding: Object.freeze({
        compact: 1.5,
        standard: 2,
        comfortable: 2.5,
      }),
      toolbarGap: Object.freeze({
        compact: 0.75,
        standard: 1,
        comfortable: 1.25,
      }),
      listGap: Object.freeze({
        compact: 0.75,
        standard: 1,
        comfortable: 1.25,
      }),
    }),
  }),
  states: Object.freeze({
    feedback: Object.freeze({
      loading: "loading",
      error: "error",
      success: "success",
      empty: "empty",
    }),
    tableSurface: Object.freeze({
      minHeight: 140,
      padding: 2,
    }),
    cardSurface: Object.freeze({
      minHeight: 120,
      padding: 1,
    }),
    pageSurface: Object.freeze({
      minHeight: "40vh",
      padding: 3,
    }),
  }),
});

export const RESPONSIVE_BREAKPOINTS = Object.freeze({
  ...APP_THEME_TOKENS.responsive,
});

export const RESPONSIVE_MIN_WIDTH = 320;

