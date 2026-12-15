import { createContext } from 'react';
import type { PaletteMode } from '@mui/material/styles';

export const THEME_MODE_STORAGE_KEY = 'luis-portfolio-color-mode';
export const COLOR_SCHEME_STORAGE_KEY = 'luis-portfolio-color-scheme';

export type ThemeModeContextValue = {
  mode: PaletteMode;
  toggleMode: () => void;
};

export const ThemeModeContext = createContext<ThemeModeContextValue | undefined>(undefined);
