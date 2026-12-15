import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import VerifiedIcon from '@mui/icons-material/Verified';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import profilePhoto from '../assets/foto-perfil.jpeg';
import { AnimatedSection } from '../components/AnimatedSection';
import { profile } from '../data/portfolio';

const highlights = ['React', 'TypeScript', 'Node.js', 'Power BI'];

export function HeroSection() {
  return (
    <AnimatedSection
      id="inicio"
      sx={{
        overflow: 'hidden',
        pb: { xs: 9, md: 13 },
        position: 'relative',
        pt: { xs: 7, md: 11 },
      }}
    >
      <Box
        aria-hidden="true"
        sx={{
          background: 'radial-gradient(circle, rgba(37, 99, 235, 0.22) 0%, rgba(37, 99, 235, 0) 70%)',
          height: { xs: 360, md: 560 },
          position: 'absolute',
          right: { xs: '-55%', md: '-12%' },
          top: { xs: 120, md: -110 },
          width: { xs: 560, md: 760 },
        }}
      />
      <Box
        aria-hidden="true"
        sx={{
          background: 'radial-gradient(circle, rgba(34, 211, 238, 0.15) 0%, rgba(34, 211, 238, 0) 72%)',
          height: 420,
          left: '-18%',
          position: 'absolute',
          top: -180,
          width: 520,
        }}
      />

      <Container sx={{ position: 'relative' }}>
        <Grid alignItems="center" container spacing={{ xs: 6, md: 9 }}>
          <Grid size={{ xs: 12, md: 7 }}>
            <Stack spacing={3.2}>
              <Stack alignItems="flex-start" spacing={1.4}>
                <Chip
                  color="secondary"
                  icon={<VerifiedIcon />}
                  label="Disponível para oportunidades em tecnologia"
                  sx={{ bgcolor: 'background.paper', borderRadius: '999px', py: 0.4 }}
                  variant="outlined"
                />
                <Typography color="primary" fontWeight={800} letterSpacing="0.1em" textTransform="uppercase" variant="overline">
                  Portfólio profissional
                </Typography>
              </Stack>

              <Stack spacing={1.7}>
                <Typography sx={{ letterSpacing: '-0.055em', maxWidth: 780 }} variant="h1">
                  {profile.name}
                </Typography>
                <Typography color="text.secondary" sx={{ maxWidth: 760 }} variant="h3">
                  {profile.headline}
                </Typography>
              </Stack>

              <Typography color="text.secondary" sx={{ fontSize: { xs: '1.05rem', md: '1.15rem' }, maxWidth: 690 }} variant="body1">
                Desenvolvo aplicações web responsivas e soluções orientadas a dados com React, TypeScript, Node.js e Power BI.
              </Typography>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                <Button component="a" endIcon={<ArrowForwardIcon />} href="#projetos" size="large" variant="contained">
                  Ver projetos
                </Button>
                <Button component="a" href="#contato" size="large" startIcon={<MailOutlineIcon />} variant="outlined">
                  Entrar em contato
                </Button>
              </Stack>

              <Stack direction="row" flexWrap="wrap" gap={1}>
                {highlights.map((item) => (
                  <Chip key={item} label={item} size="small" variant="outlined" />
                ))}
              </Stack>
            </Stack>
          </Grid>

          <Grid size={{ xs: 12, md: 5 }}>
            <Box sx={{ display: 'grid', justifyItems: { xs: 'center', md: 'end' }, position: 'relative' }}>
              <Box
                sx={{
                  background: 'linear-gradient(145deg, rgba(37, 99, 235, 0.75), rgba(34, 211, 238, 0.52))',
                  borderRadius: { xs: '28px', md: '36px' },
                  boxShadow: '0 28px 80px rgba(15, 23, 42, 0.22)',
                  maxWidth: 300,
                  p: 1.2,
                  position: 'relative',
                  width: { xs: 'calc(100vw - 32px)', sm: '100%' },
                }}
              >
                <Box
                  alt={profile.name}
                  component="img"
                  src={profilePhoto}
                  sx={{
                    aspectRatio: '9 / 16',
                    bgcolor: '#f5f0f0',
                    borderRadius: { xs: '22px', md: '29px' },
                    display: 'block',
                    objectFit: 'contain',
                    objectPosition: 'center',
                    width: '100%',
                  }}
                />
              </Box>

              <Paper
                elevation={0}
                sx={{
                  backdropFilter: 'blur(18px)',
                  border: 1,
                  borderColor: 'divider',
                  bottom: { xs: -26, sm: 24 },
                  left: { xs: '50%', sm: -36 },
                  maxWidth: 260,
                  p: 2,
                  position: 'absolute',
                  transform: { xs: 'translateX(-50%)', sm: 'none' },
                  width: { xs: '82%', sm: 'auto' },
                }}
              >
                <Stack spacing={0.7}>
                  <Typography color="primary" fontWeight={800} variant="overline">
                    Foco profissional
                  </Typography>
                  <Typography fontWeight={700} variant="body2">
                    Front-end • Full Stack Júnior • Dados &amp; BI
                  </Typography>
                </Stack>
              </Paper>
            </Box>
          </Grid>
        </Grid>
      </Container>
    </AnimatedSection>
  );
}
