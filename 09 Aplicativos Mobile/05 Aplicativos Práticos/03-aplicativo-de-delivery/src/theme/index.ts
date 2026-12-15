import { MD3LightTheme } from "react-native-paper";

type AppTheme = typeof MD3LightTheme & {
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
  radius: {
    sm: number;
    md: number;
    lg: number;
  };
  elevation: {
    card: number;
    fab: number;
  };
};

export const appTheme: AppTheme = {
  ...MD3LightTheme,
  roundness: 14,
  colors: {
    ...MD3LightTheme.colors,
    primary: "#D9480F",
    onPrimary: "#FFFFFF",
    secondary: "#F08C00",
    onSecondary: "#FFFFFF",
    background: "#FFF8F0",
    surface: "#FFFFFF",
    surfaceVariant: "#FCEDE1",
    outline: "#D9B9A1",
    error: "#C92A2A",
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
  },
  radius: {
    sm: 8,
    md: 14,
    lg: 20,
  },
  elevation: {
    card: 2,
    fab: 4,
  },
};
