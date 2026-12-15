import { createTheme, type PaletteMode } from '@mui/material/styles';

declare module '@mui/material/styles' {
  interface CssThemeVariables {
    enabled: true;
  }
}

const fontFamily = ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'].join(',');

export const buildTheme = (defaultColorScheme: PaletteMode = 'light') =>
  createTheme({
    cssVariables: {
      colorSchemeSelector: 'data-mui-color-scheme',
      cssVarPrefix: 'portfolio',
    },
    defaultColorScheme,
    colorSchemes: {
      light: {
        palette: {
          mode: 'light',
          primary: {
            main: '#2563EB',
            dark: '#1D4ED8',
            light: '#60A5FA',
            contrastText: '#FFFFFF',
          },
          secondary: {
            main: '#0891B2',
            dark: '#0E7490',
            light: '#22D3EE',
            contrastText: '#FFFFFF',
          },
          success: {
            main: '#15803D',
          },
          warning: {
            main: '#B45309',
          },
          info: {
            main: '#0284C7',
          },
          background: {
            default: '#F6F9FE',
            paper: '#FFFFFF',
          },
          text: {
            primary: '#0F172A',
            secondary: '#475569',
          },
          divider: 'rgba(15, 23, 42, 0.10)',
          action: {
            hover: 'rgba(37, 99, 235, 0.07)',
            selected: 'rgba(37, 99, 235, 0.11)',
            focus: 'rgba(37, 99, 235, 0.16)',
          },
        },
      },
      dark: {
        palette: {
          mode: 'dark',
          primary: {
            main: '#60A5FA',
            dark: '#3B82F6',
            light: '#93C5FD',
            contrastText: '#07111F',
          },
          secondary: {
            main: '#22D3EE',
            dark: '#06B6D4',
            light: '#67E8F9',
            contrastText: '#07111F',
          },
          success: {
            main: '#4ADE80',
          },
          warning: {
            main: '#FBBF24',
          },
          info: {
            main: '#38BDF8',
          },
          background: {
            default: '#07111F',
            paper: '#0C1728',
          },
          text: {
            primary: '#F8FAFC',
            secondary: '#A8B6CA',
          },
          divider: 'rgba(148, 163, 184, 0.18)',
          action: {
            hover: 'rgba(96, 165, 250, 0.10)',
            selected: 'rgba(96, 165, 250, 0.16)',
            focus: 'rgba(96, 165, 250, 0.22)',
          },
        },
      },
    },
    typography: {
      fontFamily,
      h1: {
        fontWeight: 800,
        fontSize: 'clamp(2.5rem, 6vw, 5rem)',
        letterSpacing: '-0.045em',
        lineHeight: 1.02,
      },
      h2: {
        fontWeight: 800,
        fontSize: 'clamp(2rem, 4vw, 3.35rem)',
        letterSpacing: '-0.035em',
        lineHeight: 1.08,
      },
      h3: {
        fontWeight: 700,
        fontSize: 'clamp(1.55rem, 2.5vw, 2.25rem)',
        letterSpacing: '-0.025em',
        lineHeight: 1.18,
      },
      h4: {
        fontWeight: 700,
        fontSize: '1.45rem',
        letterSpacing: '-0.02em',
        lineHeight: 1.25,
      },
      h5: {
        fontWeight: 700,
        fontSize: '1.15rem',
        lineHeight: 1.35,
      },
      h6: {
        fontWeight: 700,
      },
      subtitle1: {
        fontWeight: 600,
      },
      button: {
        fontWeight: 700,
        letterSpacing: '-0.01em',
        textTransform: 'none',
      },
      body1: {
        lineHeight: 1.75,
      },
      body2: {
        lineHeight: 1.65,
      },
    },
    spacing: 8,
    shape: {
      borderRadius: 16,
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: (theme) => {
          const palette = theme.vars?.palette ?? theme.palette;

          return {
            '*': {
              boxSizing: 'border-box',
            },
            html: {
              backgroundColor: palette.background.default,
              scrollBehavior: 'smooth',
              scrollPaddingTop: '104px',
            },
            body: {
              backgroundAttachment: 'fixed',
              backgroundColor: palette.background.default,
              backgroundImage:
                'radial-gradient(circle at 12% 4%, rgba(37, 99, 235, 0.09), transparent 28rem), radial-gradient(circle at 88% 16%, rgba(8, 145, 178, 0.07), transparent 24rem)',
              margin: 0,
              minHeight: '100vh',
              minWidth: 320,
              ...theme.applyStyles('dark', {
                backgroundImage:
                  'radial-gradient(circle at 12% 4%, rgba(96, 165, 250, 0.10), transparent 28rem), radial-gradient(circle at 88% 16%, rgba(34, 211, 238, 0.07), transparent 24rem)',
              }),
            },
            '#root': {
              minHeight: '100vh',
            },
            'section[id]': {
              scrollMarginTop: '104px',
            },
            'a:focus-visible, button:focus-visible, [tabindex]:focus-visible': {
              outline: `3px solid ${palette.primary.main}`,
              outlineOffset: 3,
            },
            '::selection': {
              backgroundColor: 'rgba(37, 99, 235, 0.22)',
              color: '#0F172A',
              ...theme.applyStyles('dark', {
                backgroundColor: 'rgba(96, 165, 250, 0.30)',
                color: '#F8FAFC',
              }),
            },
            '@media (prefers-reduced-motion: reduce)': {
              html: {
                scrollBehavior: 'auto',
              },
              '*, *::before, *::after': {
                animationDuration: '0.01ms !important',
                animationIterationCount: '1 !important',
                scrollBehavior: 'auto !important',
                transitionDuration: '0.01ms !important',
              },
            },
          };
        },
      },
      MuiContainer: {
        defaultProps: {
          maxWidth: 'lg',
        },
      },
      MuiButton: {
        defaultProps: {
          disableElevation: true,
        },
        styleOverrides: {
          root: {
            borderRadius: 14,
            minHeight: 44,
            paddingInline: 18,
          },
          contained: {
            boxShadow: '0 10px 24px rgba(37, 99, 235, 0.18)',
            '&:hover': {
              boxShadow: '0 14px 30px rgba(37, 99, 235, 0.24)',
            },
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: ({ theme }) => {
            const palette = theme.vars?.palette ?? theme.palette;

            return {
              backgroundImage: 'none',
              border: `1px solid ${palette.divider}`,
              borderRadius: 20,
              boxShadow: 'none',
              overflow: 'hidden',
              transition: theme.transitions.create(['border-color', 'box-shadow', 'transform'], {
                duration: theme.transitions.duration.short,
              }),
              '@media (hover: hover)': {
                '&:hover': {
                  borderColor: palette.primary.main,
                  boxShadow: '0 18px 44px rgba(15, 23, 42, 0.10)',
                  transform: 'translateY(-4px)',
                  ...theme.applyStyles('dark', {
                    boxShadow: '0 20px 48px rgba(0, 0, 0, 0.28)',
                  }),
                },
              },
            };
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            borderRadius: 16,
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 999,
            fontWeight: 600,
          },
        },
      },
      MuiAvatar: {
        styleOverrides: {
          root: ({ theme }) => {
            const palette = theme.vars?.palette ?? theme.palette;

            return {
              border: `3px solid ${palette.background.paper}`,
            };
          },
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            borderRadius: 12,
          },
        },
      },
      MuiTooltip: {
        styleOverrides: {
          tooltip: {
            borderRadius: 10,
            fontSize: '0.75rem',
          },
        },
      },
    },
  });

export const portfolioTheme = buildTheme();
