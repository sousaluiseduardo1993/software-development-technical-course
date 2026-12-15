import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider, useColorScheme, type PaletteMode } from '@mui/material/styles';
import { useCallback, useEffect, useMemo, type ReactNode } from 'react';
import { portfolioTheme } from '../theme';
import {
  COLOR_SCHEME_STORAGE_KEY,
  THEME_MODE_STORAGE_KEY,
  ThemeModeContext,
  type ThemeModeContextValue,
} from './themeModeContextValue';

type ThemeModeProviderProps = {
  children: ReactNode;
};

function ThemeModeBridge({ children }: ThemeModeProviderProps) {
  const { mode: selectedMode, setMode, systemMode } = useColorScheme();
  const mode: PaletteMode =
    selectedMode === 'dark' || selectedMode === 'light'
      ? selectedMode
      : selectedMode === 'system'
        ? (systemMode ?? 'light')
        : 'light';

  const toggleMode = useCallback(() => {
    setMode(mode === 'light' ? 'dark' : 'light');
  }, [mode, setMode]);

  useEffect(() => {
    document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute('content', mode === 'dark' ? '#07111F' : '#F6F9FE');
  }, [mode]);

  const value = useMemo<ThemeModeContextValue>(
    () => ({
      mode,
      toggleMode,
    }),
    [mode, toggleMode],
  );

  return <ThemeModeContext.Provider value={value}>{children}</ThemeModeContext.Provider>;
}

export function ThemeModeProvider({ children }: ThemeModeProviderProps) {
  return (
    <ThemeProvider
      colorSchemeStorageKey={COLOR_SCHEME_STORAGE_KEY}
      defaultMode="system"
      disableTransitionOnChange
      forceThemeRerender
      modeStorageKey={THEME_MODE_STORAGE_KEY}
      noSsr
      theme={portfolioTheme}
    >
      <ThemeModeBridge>
        <CssBaseline enableColorScheme />
        {children}
      </ThemeModeBridge>
    </ThemeProvider>
  );
}
