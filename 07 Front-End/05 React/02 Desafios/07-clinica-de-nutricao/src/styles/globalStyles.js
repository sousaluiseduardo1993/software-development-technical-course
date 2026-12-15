import { alpha } from '@mui/material/styles';

export const getGlobalStyles = (theme) => ({
  ':root': {
    '--color-primary': theme.palette.primary.main,
    '--color-primary-dark': theme.palette.primary.dark,
    '--color-primary-light': theme.palette.primary.light,
    '--color-secondary': theme.palette.secondary.main,
    '--color-secondary-dark': theme.palette.secondary.dark,
    '--color-divider': alpha(theme.palette.primary.dark, 0.12),
    '--color-divider-strong': alpha(theme.palette.primary.dark, 0.18),
    '--color-action-hover': alpha(theme.palette.primary.dark, 0.05),
    '--color-card-hover-border': alpha(theme.palette.primary.dark, 0.2),
    '--color-section-alt': alpha(theme.palette.secondary.main, 0.12),
    '--shadow-soft': `0 10px 20px ${alpha(theme.palette.common.black, 0.04)}`,
    '--shadow-panel': `0 14px 28px ${alpha(theme.palette.common.black, 0.05)}`,
    '--shadow-card-hover': `0 18px 34px ${alpha(theme.palette.primary.dark, 0.1)}`,
    '--gradient-accent-soft': `linear-gradient(145deg, ${alpha(theme.palette.secondary.main, 0.18)} 0%, ${alpha(theme.palette.primary.light, 0.12)} 100%)`,
    '--gradient-accent-strong': `linear-gradient(155deg, ${alpha(theme.palette.primary.light, 0.18)} 0%, ${alpha(theme.palette.secondary.dark, 0.14)} 100%)`,
    '--gradient-info-card-overlay': `linear-gradient(145deg, ${alpha(theme.palette.secondary.main, 0.14)} 0%, ${alpha(theme.palette.common.white, 0)} 60%)`,
    '--gradient-surface-base': 'linear-gradient(180deg, var(--surface-bg) 0%, rgba(250, 246, 239, 0.96) 100%)',
    '--gradient-surface-muted': 'linear-gradient(180deg, rgba(255, 253, 248, 0.98) 0%, rgba(250, 246, 239, 0.94) 100%)',
    '--gradient-eyebrow': 'linear-gradient(135deg, rgba(255, 253, 248, 0.94) 0%, rgba(238, 228, 210, 0.6) 100%)',
    '--surface-hairline': `linear-gradient(90deg, transparent 0%, ${alpha(theme.palette.primary.dark, 0.16)} 50%, transparent 100%)`,
    '--surface-glow': `linear-gradient(180deg, ${alpha(theme.palette.common.white, 0.38)} 0%, ${alpha(theme.palette.common.white, 0)} 100%)`,
    '--surface-bg': theme.palette.background.paper,
    '--surface-bg-muted': alpha(theme.palette.secondary.main, 0.08),
    '--surface-border': `1px solid ${alpha(theme.palette.primary.dark, 0.1)}`,
    '--surface-border-strong': `1px solid ${alpha(theme.palette.primary.dark, 0.16)}`,
  },
  '*, *::before, *::after': {
    boxSizing: 'border-box',
  },
  html: {
    scrollBehavior: 'smooth',
  },
  body: {
    minHeight: '100vh',
    backgroundColor: theme.palette.background.default,
    backgroundImage: `
      radial-gradient(circle at 10% 10%, ${alpha(theme.palette.secondary.main, 0.18)} 0%, transparent 34%),
      radial-gradient(circle at 92% 4%, ${alpha(theme.palette.primary.light, 0.18)} 0%, transparent 36%),
      linear-gradient(180deg, ${alpha(theme.palette.background.paper, 0.85)} 0%, ${theme.palette.background.default} 48%, ${alpha(theme.palette.secondary.main, 0.08)} 100%)
    `,
    color: theme.palette.text.primary,
    textRendering: 'optimizeLegibility',
  },
  '#root': {
    minHeight: '100vh',
  },
  main: {
    overflowX: 'clip',
  },
  a: {
    color: 'inherit',
    textDecoration: 'none',
    transition: 'color 160ms ease',
  },
  '::selection': {
    backgroundColor: alpha(theme.palette.secondary.main, 0.48),
    color: theme.palette.primary.dark,
  },
  img: {
    maxWidth: '100%',
    display: 'block',
  },
  section: {
    padding: '104px 0',
    scrollMarginTop: '96px',
    position: 'relative',
  },
  '.section-grid': {
    marginTop: 'var(--section-grid-margin-mobile)',
  },
  '.surface-card': {
    height: '100%',
    overflow: 'hidden',
    borderRadius: 'var(--surface-border-radius)',
    border: 'var(--surface-border)',
    background: 'var(--gradient-surface-base)',
  },
  '.surface-card-lift': {
    transition: 'transform 220ms ease, box-shadow 220ms ease, border-color 220ms ease',
  },
  '.surface-card-lift:hover': {
    transform: 'translateY(-3px)',
    boxShadow: 'var(--shadow-card-hover)',
    borderColor: 'var(--color-card-hover-border)',
  },
  '.surface-card-content': {
    padding: 'var(--surface-padding-mobile)',
  },
  '.surface-card-content:last-child': {
    paddingBottom: 'var(--surface-padding-mobile)',
  },
  'main > section:nth-of-type(even)': {
    background: `linear-gradient(180deg, ${alpha(theme.palette.common.white, 0.5)} 0%, ${alpha(
      theme.palette.secondary.main,
      0.08,
    )} 100%)`,
  },
  'main > section::after': {
    content: '""',
    position: 'absolute',
    inset: 0,
    pointerEvents: 'none',
    background: `linear-gradient(180deg, ${alpha(theme.palette.common.white, 0.24)} 0%, ${alpha(
      theme.palette.common.white,
      0,
    )} 48%, ${alpha(theme.palette.secondary.main, 0.05)} 100%)`,
    opacity: 0.78,
  },
  'section > *': {
    position: 'relative',
    zIndex: 1,
  },
  '.skip-link': {
    position: 'absolute',
    left: '-999px',
    top: '12px',
    zIndex: 1400,
    padding: '10px 14px',
    borderRadius: '14px',
    backgroundColor: theme.palette.primary.dark,
    color: theme.palette.primary.contrastText,
    fontWeight: 700,
    boxShadow: `0 12px 22px ${alpha(theme.palette.primary.dark, 0.2)}`,
  },
  '.skip-link:focus-visible': {
    left: '12px',
  },
  ':focus-visible': {
    outline: `2px solid ${theme.palette.primary.dark}`,
    outlineOffset: 2,
    boxShadow: `0 0 0 5px ${alpha(theme.palette.secondary.main, 0.34)}`,
  },
  '.reveal-up': {
    animation: 'fadeUp 560ms ease both',
  },
  '@media (max-width:900px)': {
    section: {
      padding: '84px 0',
      scrollMarginTop: '88px',
    },
  },
  '@media (min-width:900px)': {
    '.section-grid': {
      marginTop: 'var(--section-grid-margin-desktop)',
    },
    '.surface-card-content': {
      padding: 'var(--surface-padding-desktop)',
    },
    '.surface-card-content:last-child': {
      paddingBottom: 'var(--surface-padding-desktop)',
    },
  },
  '@keyframes fadeUp': {
    from: { opacity: 0, transform: 'translateY(16px)' },
    to: { opacity: 1, transform: 'translateY(0)' },
  },
  '@media (prefers-reduced-motion: reduce)': {
    '*': {
      animationDuration: '0.01ms !important',
      animationIterationCount: '1 !important',
      transitionDuration: '0.01ms !important',
      scrollBehavior: 'auto !important',
    },
  },
});
