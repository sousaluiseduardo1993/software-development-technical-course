export type TechnologyCategory = {
  title: string;
  items: readonly string[];
};

export type EducationStatus = 'Em andamento' | 'Concluído' | 'Finalizando';

export type EducationItem = {
  title: string;
  workload?: string;
  status: EducationStatus;
};

export type CourseItem = {
  title: string;
  modality: string;
  workload?: string;
};

export type Project = {
  name: string;
  context: string;
  link?: string;
  description: string;
  technologies: readonly string[];
  coverImage: string;
  featured: boolean;
};

export type Profile = {
  name: string;
  headline: string;
  summary: string;
  objective: string;
  phone: string;
  email: string;
  github: string;
  githubUrl: string;
};
