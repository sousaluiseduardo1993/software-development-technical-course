import { extendTheme } from "native-base";

export const nativeBaseTheme = extendTheme({
  colors: {
    brand: {
      50: "#fff8f1",
      100: "#ffe8cf",
      200: "#ffd09b",
      300: "#ffb266",
      400: "#ff9637",
      500: "#ff7d14",
      600: "#e7670b",
      700: "#b84e09",
      800: "#8a3a0c",
      900: "#5c2809",
    },
    slate: {
      50: "#f8fafc",
      100: "#f1f5f9",
      200: "#e2e8f0",
      300: "#cbd5e1",
      400: "#94a3b8",
      500: "#64748b",
      600: "#475569",
      700: "#334155",
      800: "#1e293b",
      900: "#0f172a",
    },
  },
  config: {
    initialColorMode: "light",
  },
  components: {
    Button: {
      baseStyle: {
        rounded: "xl",
      },
      defaultProps: {
        colorScheme: "brand",
      },
    },
    Input: {
      baseStyle: {
        rounded: "xl",
      },
      defaultProps: {
        borderColor: "slate.300",
      },
    },
  },
});
