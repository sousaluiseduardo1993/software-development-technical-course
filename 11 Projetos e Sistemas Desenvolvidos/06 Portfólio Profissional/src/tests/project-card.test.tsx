import { ThemeProvider } from '@mui/material/styles';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { ProjectCard } from '../components/ProjectCard';
import { projects } from '../data/portfolio';
import { buildTheme } from '../theme';

const theme = buildTheme('light');

afterEach(cleanup);

describe('ProjectCard', () => {
  it('renderiza a variante principal com conteúdo, tecnologias e link externo', () => {
    const project = projects.find((item) => item.featured);

    expect(project).toBeDefined();

    render(
      <ThemeProvider theme={theme}>
        <ProjectCard featured project={project!} />
      </ThemeProvider>,
    );

    expect(screen.getByRole('heading', { name: project!.name })).toBeInTheDocument();
    expect(screen.getByText(project!.description)).toBeInTheDocument();
    expect(screen.getByText('PostgreSQL')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: `Capa do projeto ${project!.name}` })).toHaveAttribute(
      'src',
      project!.coverImage,
    );
    expect(screen.getByRole('link', { name: /visualizar projeto/i })).toHaveAttribute('href', project!.link);
    expect(screen.getByRole('link', { name: /visualizar projeto/i })).toHaveAttribute('target', '_blank');
  });

  it('renderiza Mundo Fitness como card secundário com capa em carregamento lazy', () => {
    const project = projects.find((item) => item.name === 'Mundo Fitness');

    expect(project).toBeDefined();

    render(
      <ThemeProvider theme={theme}>
        <ProjectCard project={project!} />
      </ThemeProvider>,
    );

    expect(project!.featured).toBe(false);
    expect(screen.getByRole('heading', { name: 'Mundo Fitness' })).toBeInTheDocument();
    expect(screen.getByText('Aplicação web fitness')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Capa do projeto Mundo Fitness' })).toHaveAttribute('loading', 'lazy');
    expect(screen.getByText('Projeto acadêmico reservado')).toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
