import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import { AnimatedSection } from '../components/AnimatedSection';
import { ProjectCard } from '../components/ProjectCard';
import { SectionHeader } from '../components/SectionHeader';
import { projects } from '../data/portfolio';

export function ProjectsSection() {
  const featuredProject = projects.find((project) => project.featured);
  const otherProjects = projects.filter((project) => !project.featured);

  return (
    <AnimatedSection
      id="projetos"
      sx={{
        py: { xs: 8, md: 12 },
      }}
    >
      <Container>
        <Stack spacing={4}>
          <SectionHeader
            eyebrow="Projetos desenvolvidos"
            title="Projetos acadêmicos e profissionais"
            description="Seleção de aplicações web responsivas com foco em uso real, navegação clara e entrega visual consistente."
          />
          {featuredProject && <ProjectCard featured project={featuredProject} />}
          <Grid container justifyContent="center" spacing={2.4}>
            {otherProjects.map((project) => (
              <Grid key={project.name} size={{ xs: 12, sm: 6, md: 4 }}>
                <ProjectCard project={project} />
              </Grid>
            ))}
          </Grid>
        </Stack>
      </Container>
    </AnimatedSection>
  );
}
