export const SEMANTIC_COLOR_TOKENS = Object.freeze({
  light: Object.freeze({
    primary: "#0e8f6a",
    secondary: "#ff7236",
    surface: "#fdfefe",
    background: "#edf3fb",
    border: "#ccd7e6",
    dashboard: Object.freeze({
      page: "#edf3fb",
      header: "#fdfefe",
      sidebar: "#fdfefe",
      surface: "#f8fbff",
      panel: "#f8fbff",
      card: "#ffffff",
      cardInner: "#f0f5fc",
      input: "#ffffff",
      inputReadonly: "#f0f5fc",
      menu: "#ffffff",
      table: "#f8fbff",
      border: "#ccd7e6",
      borderStrong: "#95ac9e",
      hover: "#d8ece5",
      selected: "#c7e4d8",
      disabledBg: "#e3e9f1",
      disabledText: "#7f93ad",
    }),
    text: Object.freeze({
      primary: "#101a2a",
      secondary: "#475a74",
      disabled: "#7f93ad",
    }),
  }),
  dark: Object.freeze({
    primary: "#35ddb0",
    secondary: "#ff9450",
    surface: "#101d32",
    background: "#07111f",
    border: "#2a4165",
    dashboard: Object.freeze({
      page: "#07111f",
      header: "#0b1728",
      sidebar: "#0b1728",
      surface: "#101d32",
      panel: "#13233b",
      card: "#162842",
      cardInner: "#1b304f",
      input: "#0f1d32",
      inputReadonly: "#13233b",
      menu: "#12223a",
      table: "#101d32",
      border: "#2a4165",
      borderStrong: "#3a5b87",
      hover: "#1a3443",
      selected: "#214d44",
      disabledBg: "#172640",
      disabledText: "#7087a8",
    }),
    text: Object.freeze({
      primary: "#f1f7ff",
      secondary: "#9fb4d2",
      disabled: "#7087a8",
    }),
  }),
});

export const SEMANTIC_STATE_TOKENS = Object.freeze({
  hover: Object.freeze({
    light: "#d8ece5",
    dark: "#1a3443",
  }),
  active: Object.freeze({
    scale: 0.995,
  }),
  disabled: Object.freeze({
    light: "#e3e9f1",
    dark: "#172640",
    alphaValue: 0.48,
  }),
  info: Object.freeze({
    light: "#109fdf",
    dark: "#4fcdfd",
  }),
  success: Object.freeze({
    light: "#189954",
    dark: "#5ee093",
  }),
  warning: Object.freeze({
    light: "#ec980f",
    dark: "#fbbf24",
  }),
  error: Object.freeze({
    light: "#d63333",
    dark: "#ff8286",
  }),
  action: Object.freeze({
    selected: Object.freeze({
      light: "#c7e4d8",
      dark: "#214d44",
    }),
    focus: Object.freeze({
      light: "#b1dbc9",
      dark: "#2f6a5b",
    }),
  }),
  focus: Object.freeze({
    ringWidth: 2,
    softRingWidth: 5,
    outlineOffset: 2,
    ringOpacity: 0.24,
    ringOpacityDark: 0.34,
  }),
});

export const SEMANTIC_TYPOGRAPHY_SCALE = Object.freeze({
  h1: Object.freeze({
    fontSize: "clamp(2.08rem, 6vw, 3.34rem)",
    lineHeight: 1.04,
    letterSpacing: "-0.03em",
    fontWeight: 800,
  }),
  h2: Object.freeze({
    fontSize: "clamp(1.82rem, 5vw, 2.86rem)",
    lineHeight: 1.08,
    letterSpacing: "-0.028em",
    fontWeight: 800,
  }),
  h3: Object.freeze({
    fontSize: "clamp(1.5rem, 4vw, 2.18rem)",
    lineHeight: 1.12,
    letterSpacing: "-0.024em",
    fontWeight: 700,
  }),
  h4: Object.freeze({
    fontSize: "clamp(1.26rem, 3.7vw, 1.88rem)",
    lineHeight: 1.16,
    letterSpacing: "-0.02em",
    fontWeight: 700,
  }),
  h5: Object.freeze({
    fontSize: "clamp(1.08rem, 3vw, 1.42rem)",
    lineHeight: 1.22,
    letterSpacing: "-0.016em",
    fontWeight: 700,
  }),
  h6: Object.freeze({
    fontSize: "clamp(1rem, 2.7vw, 1.18rem)",
    lineHeight: 1.24,
    letterSpacing: "-0.012em",
    fontWeight: 700,
  }),
  body1: Object.freeze({
    fontSize: "clamp(0.93rem, 2.3vw, 1rem)",
    lineHeight: 1.62,
    fontWeight: 400,
  }),
  body2: Object.freeze({
    fontSize: "clamp(0.84rem, 2vw, 0.93rem)",
    lineHeight: 1.56,
    fontWeight: 400,
  }),
  body: Object.freeze({
    fontSize: "clamp(0.93rem, 2.3vw, 1rem)",
    lineHeight: 1.62,
    fontWeight: 400,
  }),
  caption: Object.freeze({
    fontSize: "0.78rem",
    lineHeight: 1.4,
    fontWeight: 500,
    letterSpacing: "0.01em",
  }),
  label: Object.freeze({
    fontSize: "0.82rem",
    lineHeight: 1.3,
    fontWeight: 700,
  }),
  button: Object.freeze({
    fontSize: "0.92rem",
    lineHeight: 1.24,
    fontWeight: 700,
    letterSpacing: "0.02em",
  }),
});

export const SEMANTIC_SPACING_SCALE = Object.freeze({
  baseUnit: 4,
  scale: Object.freeze({
    xxs: 4,
    xs: 8,
    sm: 12,
    md: 16,
    lg: 24,
    xl: 32,
  }),
});

export const SEMANTIC_RADIUS_SCALE = Object.freeze({
  scale: Object.freeze({
    sm: 10,
    md: 12,
    lg: 14,
    xl: 16,
    panel: 24,
    pill: 999,
  }),
});

