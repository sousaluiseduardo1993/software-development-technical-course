import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import HourglassBottomRoundedIcon from '@mui/icons-material/HourglassBottomRounded';
import SchoolRoundedIcon from '@mui/icons-material/SchoolRounded';
import Box from '@mui/material/Box';
import Chip, { type ChipProps } from '@mui/material/Chip';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { AnimatedSection } from '../components/AnimatedSection';
import { SectionHeader } from '../components/SectionHeader';
import { educationItems } from '../data/portfolio';
import type { EducationStatus } from '../types/portfolio';

const statusConfig: Record<EducationStatus, { color: ChipProps['color']; icon: typeof SchoolRoundedIcon }> = {
  'Em andamento': { color: 'info', icon: SchoolRoundedIcon },
  Concluído: { color: 'success', icon: CheckCircleOutlineRoundedIcon },
  Finalizando: { color: 'warning', icon: HourglassBottomRoundedIcon },
};

export function EducationSection() {
  return (
    <AnimatedSection id="formacao" sx={{ py: { xs: 8, md: 12 } }}>
      <Container>
        <Grid alignItems="flex-start" container spacing={{ xs: 4.5, md: 7 }}>
          <Grid size={{ xs: 12, md: 5 }}>
            <SectionHeader
              eyebrow="Formação acadêmica"
              title="Base técnica com continuidade em tecnologia"
              description="Formação organizada para desenvolvimento de sistemas, dados e evolução acadêmica em Inteligência Artificial e Machine Learning."
            />
          </Grid>

          <Grid size={{ xs: 12, md: 7 }}>
            <Stack spacing={2} sx={{ position: 'relative' }}>
              <Box
                aria-hidden="true"
                sx={{
                  bgcolor: 'divider',
                  bottom: 32,
                  left: { xs: 23, sm: 27 },
                  position: 'absolute',
                  top: 32,
                  width: 1,
                }}
              />
              {educationItems.map((item) => {
                const config = statusConfig[item.status];
                const StatusIcon = config.icon;

                return (
                  <Paper
                    elevation={0}
                    key={item.title}
                    sx={{
                      border: 1,
                      borderColor: 'divider',
                      p: { xs: 2.2, sm: 2.8 },
                      position: 'relative',
                      transition: 'border-color 180ms ease, transform 180ms ease',
                      '&:hover': { borderColor: 'primary.main', transform: 'translateX(2px)' },
                    }}
                  >
                    <Stack alignItems="flex-start" direction="row" spacing={{ xs: 1.7, sm: 2.2 }}>
                      <Box
                        sx={{
                          alignItems: 'center',
                          bgcolor: 'background.paper',
                          border: 1,
                          borderColor: 'divider',
                          borderRadius: '14px',
                          color: config.color + '.main',
                          display: 'inline-flex',
                          flex: '0 0 auto',
                          height: { xs: 46, sm: 54 },
                          justifyContent: 'center',
                          position: 'relative',
                          width: { xs: 46, sm: 54 },
                          zIndex: 1,
                        }}
                      >
                        <StatusIcon />
                      </Box>

                      <Stack spacing={1.3} sx={{ minWidth: 0, pt: 0.35 }}>
                        <Typography component="h3" fontWeight={800} sx={{ fontSize: { xs: '1rem', sm: '1.08rem' } }}>
                          {item.title}
                        </Typography>
                        <Stack direction="row" flexWrap="wrap" gap={1}>
                          {item.workload ? <Chip label={item.workload} size="small" variant="outlined" /> : null}
                          <Chip color={config.color} icon={<StatusIcon />} label={item.status} size="small" />
                        </Stack>
                      </Stack>
                    </Stack>
                  </Paper>
                );
              })}
            </Stack>
          </Grid>
        </Grid>
      </Container>
    </AnimatedSection>
  );
}
