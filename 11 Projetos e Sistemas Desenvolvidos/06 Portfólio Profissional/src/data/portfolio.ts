import type { CourseItem, EducationItem, Profile, Project, TechnologyCategory } from '../types/portfolio';

export const profile: Profile = {
  name: 'Luis Eduardo',
  headline: 'Desenvolvedor Front-End | Full Stack Júnior | Dados & BI',
  summary:
    'Profissional em formação na área de tecnologia com foco em desenvolvimento web, dados e business intelligence. Possui experiência acadêmica e prática com React, Angular, Node.js, Power BI e desenvolvimento de aplicações responsivas.',
  objective:
    'Atuar como Desenvolvedor Front-End, Desenvolvedor Full Stack Júnior, Analista de Dados ou Desenvolvedor de Business Intelligence, aplicando conhecimentos em JavaScript, TypeScript, Angular, React, Node.js, Power BI e Ciência de Dados para contribuir com soluções tecnológicas e geração de valor para o negócio.',
  phone: '(00) 00000-0000',
  email: 'usuario-01@example.com',
  github: 'luiseduardosenacdf',
  githubUrl: 'https://github.com/luiseduardosenacdf',
};

export const technologyCategories: readonly TechnologyCategory[] = [
  {
    title: 'Front-end',
    items: [
      'HTML5',
      'CSS3',
      'JavaScript',
      'TypeScript',
      'React',
      'Angular',
      'Vite',
      'Material UI',
      'React Query',
      'Responsividade',
      'Componentização',
    ],
  },
  {
    title: 'Back-end e APIs',
    items: ['Node.js', 'Express', 'APIs REST', 'MySQL', 'PostgreSQL', 'OpenAPI', 'Consumo de APIs'],
  },
  {
    title: 'Dados e BI',
    items: ['Python', 'SQL', 'Power BI', 'DAX', 'Power Query', 'Google Colab'],
  },
  {
    title: 'Testes e qualidade',
    items: ['Jest', 'Vitest', 'Playwright', 'Selenium', 'Postman', 'Metodologias Ágeis'],
  },
  {
    title: 'Cloud e ferramentas',
    items: ['AWS', 'Vercel', 'Git', 'GitHub', 'npm', 'VS Code', 'Adobe Photoshop (Intermediário)', 'Canva (Intermediário)'],
  },
];

export const educationItems: readonly EducationItem[] = [
  {
    title: 'Graduação Tecnológica em Inteligência Artificial e Machine Learning',
    workload: '2.000 horas',
    status: 'Em andamento',
  },
  {
    title: 'Técnico em Desenvolvimento de Sistemas',
    workload: '1.200 horas',
    status: 'Concluído',
  },
  {
    title: 'Técnico em Ciência de Dados',
    workload: '1.000 horas',
    status: 'Finalizando',
  },
];

export const courseItems: readonly CourseItem[] = [
  {
    title: 'Front-End',
    modality: 'Presencial',
    workload: '200 horas',
  },
  {
    title: 'Front-End com Angular e AWS',
    modality: 'Presencial',
    workload: '80 horas',
  },
];

export const projects: readonly Project[] = [
  {
    name: 'Saúde e Bem-Estar',
    context: 'Projeto PI Final Técnico em Desenvolvimento de Sistemas',
    link: 'https://saudeebemestar-luis-senacdf-fronten.vercel.app/',
    description:
      'Aplicação full stack para gestão integrada da rotina de saúde, reunindo hábitos, treinos, refeições, hidratação, agenda, notificações e relatórios.',
    technologies: ['React', 'TypeScript', 'Material UI', 'Node.js/Express', 'PostgreSQL', 'OpenAPI'],
    coverImage: '/project-covers/saude-bem-estar.svg',
    featured: true,
  },
  {
    name: 'Mundo Fitness',
    context: 'Aplicação web fitness',
    description:
      'Plataforma web voltada para o segmento fitness com foco em experiência do usuário, navegação intuitiva e responsividade.',
    technologies: ['React', 'JavaScript', 'CSS', 'Vercel'],
    coverImage: '/project-covers/mundo-fitness.svg',
    featured: false,
  },
  {
    name: 'Adoção de Pets',
    context: 'Site responsivo e funcional',
    link: 'https://luis-devsenac-2026-04-adote-pet.vercel.app/',
    description: 'Aplicação web responsiva para divulgação e adoção de animais.',
    technologies: ['React', 'JavaScript', 'CSS'],
    coverImage: '/project-covers/adocao-pets.svg',
    featured: false,
  },
  {
    name: 'Gestão Financeira',
    context: 'Controle de Gastos',
    link: 'https://finance-manager-frontend-luisedu.vercel.app/',
    description: 'Sistema para controle financeiro pessoal com organização de receitas e despesas.',
    technologies: ['React', 'JavaScript', 'Node.js'],
    coverImage: '/project-covers/gestao-financeira.svg',
    featured: false,
  },
  {
    name: 'Clínica de Nutrição',
    context: 'Site responsivo e funcional',
    link: 'https://luis-devsenac-2026-07-clinica-essen.vercel.app/',
    description: 'Site institucional responsivo para clínica de nutrição com foco em experiência do usuário.',
    technologies: ['React', 'JavaScript', 'MUI'],
    coverImage: '/project-covers/clinica-nutricao.svg',
    featured: false,
  },
  {
    name: 'Advocacia',
    context: 'Site responsivo e funcional',
    link: 'https://luis-devsenac-2026-02-landing-react.vercel.app/',
    description: 'Landing page profissional para escritório jurídico.',
    technologies: ['React', 'JavaScript', 'CSS'],
    coverImage: '/project-covers/advocacia.svg',
    featured: false,
  },
];
