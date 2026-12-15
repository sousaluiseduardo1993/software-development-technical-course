import EmailRoundedIcon from '@mui/icons-material/EmailRounded';
import GitHubIcon from '@mui/icons-material/GitHub';
import PhoneRoundedIcon from '@mui/icons-material/PhoneRounded';
import ArrowOutwardRoundedIcon from '@mui/icons-material/ArrowOutwardRounded';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { AnimatedSection } from '../components/AnimatedSection';
import { profile } from '../data/portfolio';

export function ContactSection() {
  return (
    <AnimatedSection id="contato" sx={{ py: { xs: 8, md: 12 } }}>
      <Container>
        <Paper
          elevation={0}
          sx={{
            background: 'linear-gradient(135deg, #1d4ed8 0%, #075985 58%, #0e7490 100%)',
            border: '1px solid rgba(255, 255, 255, 0.18)',
            boxShadow: '0 30px 80px rgba(15, 23, 42, 0.2)',
            color: '#ffffff',
            overflow: 'hidden',
            p: { xs: 3, sm: 4.5, md: 6 },
            position: 'relative',
          }}
        >
          <Box
            aria-hidden="true"
            sx={{
              border: '1px solid rgba(255, 255, 255, 0.16)',
              borderRadius: '50%',
              height: 360,
              position: 'absolute',
              right: -130,
              top: -180,
              width: 360,
            }}
          />
          <Box
            aria-hidden="true"
            sx={{
              background: 'rgba(34, 211, 238, 0.18)',
              borderRadius: '50%',
              bottom: -120,
              filter: 'blur(12px)',
              height: 260,
              left: '34%',
              position: 'absolute',
              width: 260,
            }}
          />

          <Grid alignItems="center" container spacing={{ xs: 4, md: 7 }} sx={{ position: 'relative' }}>
            <Grid size={{ xs: 12, md: 6 }}>
              <Stack spacing={1.7}>
                <Typography fontWeight={800} letterSpacing="0.1em" sx={{ color: 'rgba(255,255,255,0.78)' }} textTransform="uppercase" variant="overline">
                  Contato
                </Typography>
                <Typography component="h2" sx={{ color: '#ffffff', letterSpacing: '-0.04em' }} variant="h2">
                  Vamos conversar sobre oportunidades
                </Typography>
                <Typography sx={{ color: 'rgba(255,255,255,0.82)', fontSize: { xs: '1rem', md: '1.075rem' }, maxWidth: 600 }}>
                  Canais diretos para recrutadores, empresas e pessoas interessadas em desenvolvimento web, dados ou BI.
                </Typography>
              </Stack>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <Stack spacing={1.4}>
                <Button
                  component="a"
                  endIcon={<ArrowOutwardRoundedIcon />}
                  href={'mailto:' + profile.email}
                  size="large"
                  startIcon={<EmailRoundedIcon />}
                  sx={{
                    bgcolor: '#ffffff',
                    color: '#1d4ed8',
                    justifyContent: 'flex-start',
                    minHeight: 54,
                    px: 2.2,
                    '&:hover': { bgcolor: '#eff6ff' },
                  }}
                  variant="contained"
                >
                  <Box component="span" sx={{ overflowWrap: 'anywhere', textAlign: 'left' }}>
                    Enviar e-mail · {profile.email}
                  </Box>
                </Button>
                <Button
                  component="a"
                  href="tel:0000000000000"
                  size="large"
                  startIcon={<PhoneRoundedIcon />}
                  sx={{
                    borderColor: 'rgba(255,255,255,0.5)',
                    color: '#ffffff',
                    justifyContent: 'flex-start',
                    minHeight: 52,
                    px: 2.2,
                    '&:hover': { bgcolor: 'rgba(255,255,255,0.08)', borderColor: '#ffffff' },
                  }}
                  variant="outlined"
                >
                  Ligar agora · {profile.phone}
                </Button>
                <Button
                  component="a"
                  href={profile.githubUrl}
                  rel="noreferrer"
                  size="large"
                  startIcon={<GitHubIcon />}
                  sx={{
                    borderColor: 'rgba(255,255,255,0.5)',
                    color: '#ffffff',
                    justifyContent: 'flex-start',
                    minHeight: 52,
                    px: 2.2,
                    '&:hover': { bgcolor: 'rgba(255,255,255,0.08)', borderColor: '#ffffff' },
                  }}
                  target="_blank"
                  variant="outlined"
                >
                  Ver GitHub · {profile.github}
                </Button>
              </Stack>
            </Grid>
          </Grid>
        </Paper>
      </Container>
    </AnimatedSection>
  );
}
