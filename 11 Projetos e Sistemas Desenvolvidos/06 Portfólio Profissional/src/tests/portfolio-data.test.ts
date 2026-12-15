import { describe, expect, it } from 'vitest';
import { educationItems, profile, projects, technologyCategories } from '../data/portfolio';

describe('dados do portfólio', () => {
  it('mantém os principais dados profissionais e de contato', () => {
    expect(profile).toMatchObject({
      name: 'Luis Eduardo',
      email: 'usuario-01@example.com',
      github: 'luiseduardosenacdf',
      githubUrl: 'https://github.com/luiseduardosenacdf',
    });
  });

  it('apresenta seis projetos, cinco links públicos e um destaque', () => {
    const featuredProjects = projects.filter((project) => project.featured);

    expect(projects).toHaveLength(6);
    expect(projects.filter((project) => project.link?.startsWith('https://'))).toHaveLength(5);
    expect(featuredProjects).toHaveLength(1);
    expect(projects[0]).toBe(featuredProjects[0]);
  });

  it('define Saúde e Bem-Estar como o projeto principal', () => {
    const featuredProject = projects.find((project) => project.featured);

    expect(featuredProject).toMatchObject({
      name: 'Saúde e Bem-Estar',
      context: 'Projeto PI Final Técnico em Desenvolvimento de Sistemas',
      link: 'https://saudeebemestar-luis-senacdf-fronten.vercel.app/',
      featured: true,
      coverImage: '/project-covers/saude-bem-estar.svg',
    });
    expect(featuredProject?.technologies).toEqual(
      expect.arrayContaining(['React', 'TypeScript', 'Material UI', 'Node.js/Express', 'PostgreSQL', 'OpenAPI']),
    );
  });

  it('mantém Mundo Fitness no primeiro nível dos projetos secundários', () => {
    const mundoFitness = projects.find((project) => project.name === 'Mundo Fitness');

    expect(projects[1]).toBe(mundoFitness);
    expect(mundoFitness).toMatchObject({
      context: 'Aplicação web fitness',
      featured: false,
    });
    expect(mundoFitness?.link).toBeUndefined();
  });

  it('mantém somente as três formações e seus status atuais', () => {
    expect(educationItems).toHaveLength(3);
    expect(educationItems.map(({ title, status }) => ({ title, status }))).toEqual([
      {
        title: 'Graduação Tecnológica em Inteligência Artificial e Machine Learning',
        status: 'Em andamento',
      },
      {
        title: 'Técnico em Desenvolvimento de Sistemas',
        status: 'Concluído',
      },
      {
        title: 'Técnico em Ciência de Dados',
        status: 'Finalizando',
      },
    ]);
    expect(educationItems.some((item) => /ensino médio/i.test(item.title))).toBe(false);
  });

  it('organiza a stack em cinco áreas com as tecnologias comprovadas pelo PI', () => {
    const technologies = technologyCategories.flatMap((category) => category.items);

    expect(technologyCategories).toHaveLength(5);
    expect(technologies).toEqual(
      expect.arrayContaining([
        'React',
        'TypeScript',
        'Material UI',
        'React Query',
        'Node.js',
        'Express',
        'PostgreSQL',
        'OpenAPI',
        'Power BI',
        'Vitest',
        'Playwright',
        'Vercel',
      ]),
    );
  });
});
