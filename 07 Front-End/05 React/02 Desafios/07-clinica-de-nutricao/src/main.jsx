import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { CssBaseline, GlobalStyles, ThemeProvider } from '@mui/material';
import '@fontsource/sora/600.css';
import '@fontsource/sora/700.css';
import '@fontsource/work-sans/400.css';
import '@fontsource/work-sans/500.css';
import '@fontsource/work-sans/600.css';
import '@fontsource/work-sans/700.css';
import './index.css';
import App from './App.jsx';
import theme from './theme';
import { getGlobalStyles } from './styles/globalStyles';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <GlobalStyles styles={getGlobalStyles(theme)} />
      <App />
    </ThemeProvider>
  </StrictMode>,
);
