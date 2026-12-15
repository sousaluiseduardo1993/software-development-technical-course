import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { profile } from '../data/portfolio';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <Box component="footer" sx={{ borderTop: 1, borderColor: 'divider', py: { xs: 4, md: 5 } }}>
      <Container>
        <Stack
          alignItems={{ xs: 'flex-start', md: 'center' }}
          direction={{ xs: 'column', md: 'row' }}
          justifyContent="space-between"
          spacing={2.5}
        >
          <Stack alignItems="center" direction="row" spacing={1.4}>
            <Box
              sx={{
                alignItems: 'center',
                background: 'linear-gradient(135deg, #2563eb, #0891b2)',
                borderRadius: '12px',
                color: '#ffffff',
                display: 'inline-flex',
                fontWeight: 900,
                height: 38,
                justifyContent: 'center',
                width: 38,
              }}
            >
              LE
            </Box>
            <Box>
              <Typography fontWeight={800} lineHeight={1.2} variant="body2">
                {profile.name}
              </Typography>
              <Typography color="text.secondary" variant="caption">
                © {currentYear} Portfólio profissional
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" flexWrap="wrap" gap={2.2}>
            <Link color="text.secondary" href="#inicio" underline="hover" variant="body2">
              Início
            </Link>
            <Link color="text.secondary" href="#projetos" underline="hover" variant="body2">
              Projetos
            </Link>
            <Link color="text.secondary" href="#contato" underline="hover" variant="body2">
              Contato
            </Link>
          </Stack>

          <Typography color="text.secondary" variant="body2">
            React • TypeScript • Vite • Material UI
          </Typography>
        </Stack>
      </Container>
    </Box>
  );
}
