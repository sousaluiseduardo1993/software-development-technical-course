import LaunchIcon from '@mui/icons-material/Launch';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { motion, useReducedMotion } from 'framer-motion';
import type { Project } from '../types/portfolio';

type ProjectCardProps = {
  project: Project;
  featured?: boolean;
};

export function ProjectCard({ project, featured = project.featured }: ProjectCardProps) {
  const reduceMotion = useReducedMotion();

  return (
    <Card
      component={motion.article}
      whileHover={reduceMotion ? undefined : { y: -5 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      sx={{
        display: 'flex',
        flexDirection: featured ? { xs: 'column', md: 'row' } : 'column',
        height: '100%',
        overflow: 'hidden',
        borderColor: featured ? 'primary.main' : 'divider',
        boxShadow: featured ? '0 24px 64px rgba(37, 99, 235, 0.14)' : 'none',
        '&:hover': {
          borderColor: featured ? 'primary.main' : 'secondary.main',
          boxShadow: featured ? '0 28px 72px rgba(37, 99, 235, 0.2)' : '0 18px 44px rgba(15, 23, 42, 0.1)',
        },
      }}
    >
      <Box
        alt={`Capa do projeto ${project.name}`}
        component="img"
        decoding="async"
        loading={featured ? 'eager' : 'lazy'}
        src={project.coverImage}
        sx={{
          alignSelf: featured ? { md: 'stretch' } : undefined,
          aspectRatio: featured ? { xs: '16 / 10', md: 'auto' } : '16 / 9',
          bgcolor: 'background.default',
          display: 'block',
          flexShrink: 0,
          minHeight: featured ? { md: 400 } : undefined,
          objectFit: 'cover',
          width: featured ? { xs: '100%', md: '52%' } : '100%',
        }}
      />
      <Box sx={{ display: 'flex', flexDirection: 'column', flexGrow: 1, minWidth: 0 }}>
        <CardContent sx={{ flexGrow: 1, p: { xs: 2.25, sm: featured ? 3.5 : 2.5 } }}>
          <Stack spacing={featured ? 2.25 : 1.6}>
            <Stack spacing={0.7}>
              <Typography color={featured ? 'secondary.main' : 'primary.main'} fontWeight={800} variant="overline">
                {project.context}
              </Typography>
              <Typography component="h3" variant={featured ? 'h3' : 'h5'}>
                {project.name}
              </Typography>
            </Stack>
            <Typography color="text.secondary" variant={featured ? 'body1' : 'body2'}>
              {project.description}
            </Typography>
            <Stack direction="row" flexWrap="wrap" gap={1}>
              {project.technologies.map((technology) => (
                <Chip color="secondary" key={technology} label={technology} size="small" variant="outlined" />
              ))}
            </Stack>
          </Stack>
        </CardContent>
        <CardActions
          sx={{
            px: { xs: 2.25, sm: featured ? 3.5 : 2.5 },
            pb: { xs: 2.25, sm: featured ? 3.5 : 2.5 },
            pt: 0,
          }}
        >
          {project.link ? (
            <Button
              aria-label={`Visualizar projeto ${project.name}`}
              component="a"
              endIcon={<LaunchIcon />}
              fullWidth={!featured}
              href={project.link}
              rel="noopener noreferrer"
              target="_blank"
              variant={featured ? 'contained' : 'outlined'}
            >
              Visualizar Projeto
            </Button>
          ) : (
            <Chip label="Projeto acadêmico reservado" variant="outlined" />
          )}
        </CardActions>
      </Box>
    </Card>
  );
}
