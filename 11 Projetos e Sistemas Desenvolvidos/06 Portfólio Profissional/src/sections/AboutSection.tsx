import CodeRoundedIcon from '@mui/icons-material/CodeRounded';
import InsightsRoundedIcon from '@mui/icons-material/InsightsRounded';
import TrackChangesIcon from '@mui/icons-material/TrackChanges';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { AnimatedSection } from '../components/AnimatedSection';
import { SectionHeader } from '../components/SectionHeader';
import { profile } from '../data/portfolio';

const focusAreas = [
  {
    icon: CodeRoundedIcon,
    title: 'Desenvolvimento web',
    description: 'Interfaces responsivas, componentizadas e conectadas a APIs.',
  },
  {
    icon: InsightsRoundedIcon,
    title: 'Dados & BI',
    description: 'Análises, indicadores e visualizações para apoiar decisões.',
  },
] as const;

export function AboutSection() {
  return (
    <AnimatedSection id="sobre" sx={{ py: { xs: 8, md: 12 } }}>
      <Container>
        <Grid alignItems="stretch" container spacing={{ xs: 4, md: 7 }}>
          <Grid size={{ xs: 12, md: 5 }}>
            <Stack justifyContent="space-between" spacing={3} sx={{ height: '100%' }}>
              <SectionHeader
                eyebrow="Sobre mim"
                title="Perfil profissional objetivo e orientado a entrega"
                description={profile.summary}
              />
              <Stack direction={{ xs: 'column', sm: 'row', md: 'column' }} spacing={1.5}>
                {focusAreas.map((area) => {
                  const Icon = area.icon;

                  return (
                    <Stack alignItems="flex-start" direction="row" key={area.title} spacing={1.5}>
                      <Box
                        sx={{
                          alignItems: 'center',
                          bgcolor: 'rgba(37, 99, 235, 0.1)',
                          borderRadius: '12px',
                          color: 'primary.main',
                          display: 'inline-flex',
                          flex: '0 0 auto',
                          height: 42,
                          justifyContent: 'center',
                          width: 42,
                        }}
                      >
                        <Icon fontSize="small" />
                      </Box>
                      <Box>
                        <Typography fontWeight={800}>{area.title}</Typography>
                        <Typography color="text.secondary" variant="body2">
                          {area.description}
                        </Typography>
                      </Box>
                    </Stack>
                  );
                })}
              </Stack>
            </Stack>
          </Grid>

          <Grid size={{ xs: 12, md: 7 }}>
            <Paper
              elevation={0}
              sx={{
                background:
                  'linear-gradient(145deg, rgba(37, 99, 235, 0.075), rgba(34, 211, 238, 0.045) 52%, transparent)',
                border: 1,
                borderColor: 'divider',
                display: 'flex',
                height: '100%',
                minHeight: { md: 360 },
                overflow: 'hidden',
                p: { xs: 3, sm: 4.5, md: 5 },
                position: 'relative',
              }}
            >
              <Box
                aria-hidden="true"
                sx={{
                  border: '1px solid rgba(34, 211, 238, 0.22)',
                  borderRadius: '50%',
                  height: 240,
                  position: 'absolute',
                  right: -110,
                  top: -120,
                  width: 240,
                }}
              />
              <Stack justifyContent="center" spacing={2.4} sx={{ position: 'relative' }}>
                <Box
                  sx={{
                    alignItems: 'center',
                    bgcolor: 'primary.main',
                    borderRadius: '14px',
                    color: 'primary.contrastText',
                    display: 'inline-flex',
                    height: 48,
                    justifyContent: 'center',
                    width: 48,
                  }}
                >
                  <TrackChangesIcon />
                </Box>
                <Typography color="primary" fontWeight={800} variant="overline">
                  Objetivo profissional
                </Typography>
                <Typography sx={{ fontSize: { xs: '1.1rem', sm: '1.3rem' }, lineHeight: 1.7 }}>
                  {profile.objective}
                </Typography>
              </Stack>
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </AnimatedSection>
  );
}
