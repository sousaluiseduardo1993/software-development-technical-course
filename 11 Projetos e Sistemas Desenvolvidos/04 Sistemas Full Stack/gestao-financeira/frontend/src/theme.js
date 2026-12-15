import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#006d77"
    },
    secondary: {
      main: "#e36414"
    },
    success: {
      main: "#2d6a4f"
    },
    error: {
      main: "#b00020"
    },
    background: {
      default: "#f2f6fb",
      paper: "#ffffff"
    }
  },
  typography: {
    fontFamily: "'Montserrat', 'Segoe UI', sans-serif",
    h3: {
      fontWeight: 700
    },
    h4: {
      fontWeight: 700
    },
    h6: {
      fontWeight: 600
    }
  },
  shape: {
    borderRadius: 12
  }
});

export default theme;
