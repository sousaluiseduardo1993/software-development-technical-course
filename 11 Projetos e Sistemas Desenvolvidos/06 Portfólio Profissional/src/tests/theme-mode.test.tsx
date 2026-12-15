import Button from '@mui/material/Button';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeModeProvider } from '../contexts/ThemeModeContext';
import { useThemeMode } from '../hooks/useThemeMode';
import { buildTheme } from '../theme';

const storageKey = 'luis-portfolio-color-mode';

afterEach(cleanup);

function setPreferredColorScheme(mode: 'light' | 'dark') {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query === '(prefers-color-scheme: dark)' && mode === 'dark',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

function ThemeModeReader() {
  const { mode, toggleMode } = useThemeMode();

  return <Button onClick={toggleMode}>Modo atual: {mode}</Button>;
}

describe('tema do portfólio', () => {
  beforeEach(() => {
    window.localStorage.clear();
    setPreferredColorScheme('light');
  });

  it('configura os esquemas light e dark com variáveis CSS do MUI', () => {
    const theme = buildTheme('light');

    expect(theme.colorSchemes.light!.palette.primary.main).toBe('#2563EB');
    expect(theme.colorSchemes.light!.palette.secondary.main).toBe('#0891B2');
    expect(theme.colorSchemes.light!.palette.background.default).toBe('#F6F9FE');
    expect(theme.colorSchemes.dark!.palette.primary.main).toBe('#60A5FA');
    expect(theme.colorSchemes.dark!.palette.secondary.main).toBe('#22D3EE');
    expect(theme.colorSchemes.dark!.palette.background.default).toBe('#07111F');
    expect(theme.vars).toBeDefined();
  });

  it('respeita a preferência escura do sistema na primeira visita', async () => {
    setPreferredColorScheme('dark');

    render(
      <ThemeModeProvider>
        <ThemeModeReader />
      </ThemeModeProvider>,
    );

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /modo atual: dark/i })).toBeInTheDocument();
    });
  });

  it('restaura e persiste a escolha explícita do usuário', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(storageKey, 'dark');

    render(
      <ThemeModeProvider>
        <ThemeModeReader />
      </ThemeModeProvider>,
    );

    const toggle = await screen.findByRole('button', { name: /modo atual: dark/i });
    await user.click(toggle);

    expect(screen.getByRole('button', { name: /modo atual: light/i })).toBeInTheDocument();
    expect(window.localStorage.getItem(storageKey)).toBe('light');
  });
});
