import { extendTheme } from "native-base";

export const nativeBaseTheme = extendTheme({
  space: {
    xs: 1,
    sm: 2,
    md: 4,
    lg: 6,
    xl: 8,
  },
  radii: {
    md: 8,
    lg: 12,
    xl: 16,
    "2xl": 20,
  },
  fontSizes: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    "2xl": 24,
    "3xl": 30,
  },
  fontWeights: {
    normal: "400",
    medium: "500",
    semibold: "600",
    bold: "700",
  },
  colors: {
    primary: {
      50: "#EEF2FF",
      100: "#E0E7FF",
      200: "#C7D2FE",
      300: "#A5B4FC",
      400: "#818CF8",
      500: "#4F46E5",
      600: "#4338CA",
      700: "#3730A3",
      800: "#312E81",
      900: "#1E1B4B",
    },
    background: {
      default: "#F8FAFC",
    },
    surface: {
      default: "#FFFFFF",
    },
    text: {
      primary: "#0F172A",
      secondary: "#475569",
      inverse: "#FFFFFF",
    },
    border: {
      default: "#E2E8F0",
    },
    success: {
      50: "#F0FDF4",
      100: "#DCFCE7",
      200: "#BBF7D0",
      300: "#86EFAC",
      400: "#4ADE80",
      500: "#16A34A",
      600: "#15803D",
      700: "#166534",
      800: "#14532D",
      900: "#052E16",
    },
    error: {
      50: "#FEF2F2",
      100: "#FEE2E2",
      200: "#FECACA",
      300: "#FCA5A5",
      400: "#F87171",
      500: "#DC2626",
      600: "#B91C1C",
      700: "#991B1B",
      800: "#7F1D1D",
      900: "#450A0A",
    },
    warning: {
      50: "#FFFBEB",
      100: "#FEF3C7",
      200: "#FDE68A",
      300: "#FCD34D",
      400: "#FBBF24",
      500: "#D97706",
      600: "#B45309",
      700: "#92400E",
      800: "#78350F",
      900: "#451A03",
    },
  },
  config: {
    initialColorMode: "light",
  },
  components: {
    Button: {
      baseStyle: {
        h: 12,
        minH: 12,
        borderRadius: "xl",
        justifyContent: "center",
        alignItems: "center",
        _text: {
          fontSize: "md",
          fontWeight: "semibold",
          letterSpacing: 0,
        },
      },
      variants: {
        primary: {
          bg: "primary.500",
          _text: {
            color: "text.inverse",
          },
          _pressed: {
            bg: "primary.600",
          },
          _disabled: {
            bg: "primary.200",
            _text: {
              color: "text.secondary",
            },
          },
        },
        secondary: {
          bg: "surface.default",
          borderWidth: 1,
          borderColor: "border.default",
          _text: {
            color: "text.primary",
          },
          _pressed: {
            bg: "background.default",
          },
        },
        ghost: {
          bg: "transparent",
          _text: {
            color: "primary.600",
          },
          _pressed: {
            bg: "primary.50",
          },
        },
      },
      defaultProps: {
        variant: "primary",
      },
    },
    Input: {
      baseStyle: {
        h: 12,
        borderRadius: "xl",
        borderWidth: 1,
        borderColor: "border.default",
        bg: "surface.default",
        color: "text.primary",
        _focus: {
          borderColor: "primary.500",
          bg: "surface.default",
        },
        _invalid: {
          borderColor: "error.500",
        },
        _disabled: {
          bg: "background.default",
        },
      },
      defaultProps: {
        selectionColor: "primary.500",
      },
    },
    Text: {
      baseStyle: {
        color: "text.primary",
      },
    },
    Spinner: {
      defaultProps: {
        color: "primary.500",
      },
    },
    Switch: {
      defaultProps: {
        colorScheme: "primary",
      },
    },
  },
});
