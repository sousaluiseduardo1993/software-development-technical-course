import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/inter/800.css';
import InitColorSchemeScript from '@mui/material/InitColorSchemeScript';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ThemeModeProvider } from './contexts/ThemeModeContext';
import { COLOR_SCHEME_STORAGE_KEY, THEME_MODE_STORAGE_KEY } from './contexts/themeModeContextValue';
import { AppRoutes } from './routes/AppRoutes';

createRoot(document.getElementById('root')!).render(
  <>
    <InitColorSchemeScript
      attribute="data-mui-color-scheme"
      colorSchemeStorageKey={COLOR_SCHEME_STORAGE_KEY}
      defaultMode="system"
      modeStorageKey={THEME_MODE_STORAGE_KEY}
    />
    <StrictMode>
      <BrowserRouter>
        <ThemeModeProvider>
          <AppRoutes />
        </ThemeModeProvider>
      </BrowserRouter>
    </StrictMode>
  </>,
);
