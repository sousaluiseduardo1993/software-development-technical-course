import { ThemeProvider } from '@mui/material/styles';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { HomePage } from '../pages/HomePage';
import { buildTheme } from '../theme';

afterEach(cleanup);

describe('HomePage', () => {
  it('mantém a ordem definida das sete seções do portfólio', () => {
    const { container } = render(
      <ThemeProvider theme={buildTheme('light')}>
        <HomePage />
      </ThemeProvider>,
    );

    const sectionIds = Array.from(container.querySelectorAll('section[id]'), (section) => section.id);

    expect(sectionIds).toEqual(['inicio', 'sobre', 'stack', 'formacao', 'cursos', 'projetos', 'contato']);
  });

  it('renderiza a hierarquia e os conteúdos principais da página', () => {
    render(
      <ThemeProvider theme={buildTheme('light')}>
        <HomePage />
      </ThemeProvider>,
    );

    expect(screen.getByRole('heading', { level: 1, name: 'Luis Eduardo' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /tecnologias organizadas por área de atuação/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /base técnica com continuidade em tecnologia/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /aprendizado aplicado em front-end e cloud/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /projetos acadêmicos e profissionais/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /saúde e bem-estar/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /vamos conversar sobre oportunidades/i })).toBeInTheDocument();
  });

  it('exibe a foto do perfil somente no Hero', () => {
    render(
      <ThemeProvider theme={buildTheme('light')}>
        <HomePage />
      </ThemeProvider>,
    );

    expect(screen.getAllByRole('img', { name: 'Luis Eduardo' })).toHaveLength(1);
  });
});
