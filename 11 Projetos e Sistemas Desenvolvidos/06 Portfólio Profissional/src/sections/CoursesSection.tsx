import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import PlaceRoundedIcon from '@mui/icons-material/PlaceRounded';
import SchoolRoundedIcon from '@mui/icons-material/SchoolRounded';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { AnimatedSection } from '../components/AnimatedSection';
import { SectionHeader } from '../components/SectionHeader';
import { courseItems } from '../data/portfolio';

export function CoursesSection() {
  return (
    <AnimatedSection
      id="cursos"
      sx={{
        background: 'linear-gradient(180deg, transparent, rgba(8, 145, 178, 0.045))',
        borderBlock: 1,
        borderColor: 'divider',
        py: { xs: 8, md: 11 },
      }}
    >
      <Container>
        <Stack spacing={{ xs: 4, md: 5 }}>
          <SectionHeader
            eyebrow="Cursos complementares"
            title="Aprendizado aplicado em front-end e cloud"
            description="Cursos presenciais e formação online contínua para reforçar fundamentos, prática de interface e ferramentas atuais."
          />

          <Grid container spacing={2.2}>
            {courseItems.map((course, index) => (
              <Grid key={course.title} size={{ xs: 12, sm: 6, md: 4 }} sx={{ display: 'flex' }}>
                <Card
                  variant="outlined"
                  sx={{
                    bgcolor: 'background.paper',
                    flex: 1,
                    transition: 'border-color 180ms ease, transform 180ms ease',
                    '&:hover': { borderColor: 'secondary.main', transform: 'translateY(-2px)' },
                  }}
                >
                  <CardContent sx={{ p: { xs: 2.5, sm: 3 }, '&:last-child': { pb: { xs: 2.5, sm: 3 } } }}>
                    <Stack spacing={2.2}>
                      <Box
                        sx={{
                          alignItems: 'center',
                          bgcolor: index === 0 ? 'primary.main' : 'rgba(8, 145, 178, 0.1)',
                          borderRadius: '14px',
                          color: index === 0 ? 'primary.contrastText' : 'secondary.main',
                          display: 'inline-flex',
                          height: 46,
                          justifyContent: 'center',
                          width: 46,
                        }}
                      >
                        <SchoolRoundedIcon fontSize="small" />
                      </Box>

                      <Stack spacing={1.3}>
                        <Typography component="h3" variant="h5">
                          {course.title}
                        </Typography>
                        <Stack direction="row" flexWrap="wrap" gap={1}>
                          <Chip icon={<PlaceRoundedIcon />} label={course.modality} size="small" variant="outlined" />
                          {course.workload ? <Chip icon={<AccessTimeRoundedIcon />} label={course.workload} size="small" /> : null}
                        </Stack>
                      </Stack>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Stack>
      </Container>
    </AnimatedSection>
  );
}
