import { ThemeProvider } from '@mui/material/styles';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { ContactSection } from '../sections/ContactSection';
import { buildTheme } from '../theme';

afterEach(cleanup);

describe('ContactSection', () => {
  it('oferece ações contextuais para telefone, e-mail e GitHub', () => {
    render(
      <ThemeProvider theme={buildTheme('light')}>
        <ContactSection />
      </ThemeProvider>,
    );

    const phoneLink = screen.getByRole('link', { name: /ligar agora/i });
    const emailLink = screen.getByRole('link', { name: /enviar e-mail/i });
    const githubLink = screen.getByRole('link', { name: /ver github/i });

    expect(phoneLink).toHaveAttribute('href', 'tel:0000000000000');
    expect(phoneLink).toHaveAccessibleName(/\(00\) 00000-0000/);
    expect(emailLink).toHaveAttribute('href', 'mailto:usuario-01@example.com');
    expect(emailLink).toHaveAccessibleName(/usuario-01@example\.com/);
    expect(githubLink).toHaveAttribute('href', 'https://github.com/luiseduardosenacdf');
    expect(githubLink).toHaveAccessibleName(/luiseduardosenacdf/i);
    expect(githubLink).toHaveAttribute('target', '_blank');
  });
});
