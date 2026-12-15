import { alpha, createTheme } from '@mui/material/styles';

const tokens = {
  color: {
    primary: '#5F7F6B',
    primaryDark: '#32463A',
    primaryLight: '#87A08E',
    secondary: '#C9B38F',
    secondaryDark: '#8C7657',
    secondarySoft: '#EEE4D2',
    textPrimary: '#1F2A24',
    textSecondary: '#5F6A63',
    textMuted: '#7A847E',
    backgroundDefault: '#F5F1E8',
    backgroundPaper: '#FFFDF8',
    surfaceSubtle: '#FAF6EF',
    outline: alpha('#32463A', 0.12),
    outlineStrong: alpha('#32463A', 0.22),
  },
  shadow: {
    primaryButton: '0 12px 24px rgba(50, 70, 58, 0.14)',
    primaryButtonHover: '0 16px 30px rgba(50, 70, 58, 0.18)',
    secondaryButton: '0 10px 20px rgba(140, 118, 87, 0.12)',
    secondaryButtonHover: '0 14px 24px rgba(140, 118, 87, 0.16)',
    card: '0 14px 28px rgba(61, 58, 49, 0.06)',
    cardHover: '0 18px 34px rgba(61, 58, 49, 0.08)',
    soft: '0 8px 18px rgba(61, 58, 49, 0.045)',
  },
  radius: {
    base: 14,
    card: 20,
    pill: 999,
  },
};

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: tokens.color.primary,
      light: tokens.color.primaryLight,
      dark: tokens.color.primaryDark,
      contrastText: tokens.color.backgroundPaper,
    },
    secondary: {
      main: tokens.color.secondary,
      dark: tokens.color.secondaryDark,
      contrastText: tokens.color.primaryDark,
    },
    background: {
      default: tokens.color.backgroundDefault,
      paper: tokens.color.backgroundPaper,
    },
    text: {
      primary: tokens.color.textPrimary,
      secondary: tokens.color.textSecondary,
      disabled: tokens.color.textMuted,
    },
    divider: tokens.color.outline,
  },
  shape: {
    borderRadius: tokens.radius.base,
  },
  typography: {
    fontFamily: '"Work Sans", "Segoe UI", sans-serif',
    h1: {
      fontFamily: '"Sora", "Work Sans", sans-serif',
      fontWeight: 700,
      fontSize: 'clamp(2.45rem, 3.8vw, 3.55rem)',
      lineHeight: 1.05,
      letterSpacing: '-0.03em',
    },
    h2: {
      fontFamily: '"Sora", "Work Sans", sans-serif',
      fontWeight: 700,
      fontSize: 'clamp(1.95rem, 2.9vw, 2.65rem)',
      lineHeight: 1.1,
      letterSpacing: '-0.02em',
    },
    h3: {
      fontFamily: '"Sora", "Work Sans", sans-serif',
      fontWeight: 600,
      fontSize: 'clamp(1.42rem, 2.15vw, 1.82rem)',
      lineHeight: 1.2,
    },
    h4: {
      fontFamily: '"Sora", "Work Sans", sans-serif',
      fontWeight: 600,
      fontSize: '1.28rem',
      lineHeight: 1.24,
      letterSpacing: '-0.01em',
    },
    h5: {
      fontFamily: '"Sora", "Work Sans", sans-serif',
      fontWeight: 600,
      lineHeight: 1.3,
      letterSpacing: '-0.01em',
    },
    subtitle1: {
      fontSize: '1.04rem',
      lineHeight: 1.68,
    },
    body1: {
      fontSize: '1rem',
      lineHeight: 1.74,
    },
    body2: {
      fontSize: '0.95rem',
      lineHeight: 1.68,
    },
    button: {
      fontWeight: 700,
      textTransform: 'none',
      letterSpacing: '0.01em',
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: tokens.radius.base,
          padding: '11px 24px',
          fontWeight: 700,
          boxShadow: 'none',
          transition:
            'transform 180ms ease, box-shadow 220ms ease, background-color 180ms ease, border-color 180ms ease',
          '&:hover': {
            transform: 'translateY(-1px)',
          },
          '&:active': {
            transform: 'translateY(0)',
          },
          '&.Mui-disabled': {
            opacity: 0.5,
          },
        },
        containedPrimary: {
          backgroundColor: tokens.color.primaryDark,
          color: tokens.color.backgroundPaper,
          boxShadow: tokens.shadow.primaryButton,
          '&:hover': {
            backgroundColor: '#405347',
            boxShadow: tokens.shadow.primaryButtonHover,
          },
        },
        containedSecondary: {
          backgroundColor: tokens.color.secondarySoft,
          color: tokens.color.primaryDark,
          border: `1px solid ${alpha(tokens.color.secondaryDark, 0.14)}`,
          boxShadow: tokens.shadow.secondaryButton,
          '&:hover': {
            backgroundColor: '#E2D3BA',
            boxShadow: tokens.shadow.secondaryButtonHover,
          },
        },
        outlined: {
          borderWidth: 1.4,
          borderColor: alpha(tokens.color.primaryDark, 0.2),
          color: tokens.color.primaryDark,
          backgroundColor: alpha(tokens.color.backgroundPaper, 0.92),
          '&:hover': {
            borderWidth: 1.4,
            borderColor: alpha(tokens.color.primaryDark, 0.26),
            backgroundColor: alpha(tokens.color.secondarySoft, 0.52),
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: tokens.radius.card,
          border: `1px solid ${tokens.color.outline}`,
          backgroundColor: tokens.color.backgroundPaper,
          backgroundImage: `linear-gradient(180deg, ${tokens.color.backgroundPaper} 0%, ${tokens.color.surfaceSubtle} 100%)`,
          boxShadow: tokens.shadow.card,
          transition: 'box-shadow 240ms ease, border-color 240ms ease, transform 240ms ease',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: tokens.radius.base,
          border: `1px solid ${alpha(tokens.color.primaryDark, 0.08)}`,
          backgroundColor: tokens.color.backgroundPaper,
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: alpha(tokens.color.backgroundPaper, 0.94),
          color: tokens.color.textPrimary,
          backdropFilter: 'blur(8px)',
          borderBottom: `1px solid ${tokens.color.outline}`,
          boxShadow: tokens.shadow.soft,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          backgroundColor: tokens.color.secondarySoft,
          border: `1px solid ${alpha(tokens.color.secondaryDark, 0.14)}`,
          color: tokens.color.primaryDark,
          fontWeight: 600,
          borderRadius: tokens.radius.pill,
          height: 28,
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          transition: 'background-color 160ms ease, transform 160ms ease',
          '&:hover': {
            backgroundColor: alpha(tokens.color.primary, 0.08),
            transform: 'translateY(-1px)',
          },
        },
      },
    },
    MuiLink: {
      styleOverrides: {
        root: {
          textDecorationColor: alpha(tokens.color.primaryDark, 0.3),
          textUnderlineOffset: '3px',
          transition: 'color 160ms ease, text-decoration-color 160ms ease',
          '&:hover': {
            color: tokens.color.primaryDark,
            textDecorationColor: alpha(tokens.color.primaryDark, 0.52),
          },
        },
      },
    },
    MuiFormControl: {
      defaultProps: {
        variant: 'outlined',
      },
    },
    MuiTextField: {
      defaultProps: {
        variant: 'outlined',
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 14,
          backgroundColor: tokens.color.backgroundPaper,
          transition: 'box-shadow 180ms ease',
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: alpha(tokens.color.primaryDark, 0.14),
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: alpha(tokens.color.primaryDark, 0.24),
          },
          '&.Mui-focused': {
            boxShadow: `0 0 0 4px ${alpha(tokens.color.secondary, 0.18)}`,
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: tokens.color.primaryDark,
            borderWidth: 1.5,
          },
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          color: tokens.color.textSecondary,
          '&.Mui-focused': {
            color: tokens.color.primaryDark,
          },
        },
      },
    },
    MuiFormHelperText: {
      styleOverrides: {
        root: {
          marginLeft: 2,
          marginRight: 2,
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          '&.Mui-selected': {
            backgroundColor: tokens.color.secondarySoft,
          },
          '&.Mui-selected:hover': {
            backgroundColor: alpha(tokens.color.secondary, 0.2),
          },
        },
      },
    },
    MuiDivider: {
      styleOverrides: {
        root: {
          borderColor: tokens.color.outline,
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          border: `1px solid ${tokens.color.outline}`,
        },
      },
    },
    MuiCheckbox: {
      styleOverrides: {
        root: {
          color: tokens.color.textSecondary,
          '&.Mui-checked': {
            color: tokens.color.primaryDark,
          },
        },
      },
    },
    MuiRating: {
      styleOverrides: {
        iconFilled: {
          color: tokens.color.secondaryDark,
        },
        iconEmpty: {
          color: alpha(tokens.color.secondaryDark, 0.24),
        },
      },
    },
  },
});

export default theme;
