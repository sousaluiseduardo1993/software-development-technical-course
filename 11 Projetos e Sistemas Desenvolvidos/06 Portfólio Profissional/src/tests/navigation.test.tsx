import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { Navigation } from '../components/Navigation';
import { ThemeModeProvider } from '../contexts/ThemeModeContext';
import { MainLayout } from '../layouts/MainLayout';

afterEach(cleanup);

function renderNavigation() {
  return render(
    <ThemeModeProvider>
      <Navigation />
    </ThemeModeProvider>,
  );
}

describe('navegação', () => {
  it('mantém um único link Projetos e usa Contato como CTA no menu desktop', () => {
    const { container } = renderNavigation();

    expect(container.querySelectorAll('a[href="#projetos"]')).toHaveLength(1);
    expect(container.querySelectorAll('a[href="#contato"]')).toHaveLength(1);
    expect(container.querySelector('a[href="#inicio"]')).toHaveAccessibleName(/voltar ao início/i);
  });

  it('abre e fecha o Drawer de navegação no mobile', async () => {
    const user = userEvent.setup();
    renderNavigation();

    await user.click(screen.getByRole('button', { name: /abrir menu/i }));

    expect(await screen.findByRole('button', { name: /fechar menu/i })).toBeInTheDocument();
    expect(screen.getByText('Navegação')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /fechar menu/i }));

    await waitFor(() => {
      expect(screen.queryByRole('button', { name: /fechar menu/i })).not.toBeInTheDocument();
    });
  });

  it('oferece skip link conectado ao conteúdo principal', () => {
    const { container } = render(
      <ThemeModeProvider>
        <MainLayout>
          <div>Conteúdo principal de teste</div>
        </MainLayout>
      </ThemeModeProvider>,
    );

    const skipLink = screen.getByRole('link', { name: /pular para o conteúdo/i });
    const main = container.querySelector('main');

    expect(main?.id).toBeTruthy();
    expect(skipLink).toHaveAttribute('href', `#${main?.id}`);
    expect(main).toHaveAttribute('tabindex', '-1');
  });
});
