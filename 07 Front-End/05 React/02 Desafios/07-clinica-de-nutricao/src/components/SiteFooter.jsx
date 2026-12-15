import { Box, Container, Divider, IconButton, Stack, Typography } from '@mui/material';
import InstagramIcon from '@mui/icons-material/Instagram';
import FacebookIcon from '@mui/icons-material/Facebook';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { clinic } from '../data/clinic';
import styles from './SiteFooter.module.css';

const SiteFooter = () => {
  const year = new Date().getFullYear();

  return (
    <Box component="footer" className={styles.footer}>
      <Container maxWidth="lg">
        <Stack spacing={3.2}>
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={2.2}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', md: 'center' }}
          >
            <Box className={styles.infoWrap}>
              <Typography variant="h6" className={styles.title}>
                {clinic.site.name}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {`Atendimento cl\u00EDnico em ${clinic.site.location} com foco em sa\u00FAde integral.`}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {clinic.site.phoneDisplay} | {clinic.site.email}
              </Typography>
            </Box>

            <Stack direction="row" spacing={1.2}>
              <IconButton
                aria-label={`Instagram da ${clinic.site.shortName}`}
                href={clinic.site.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.socialButton}
              >
                <InstagramIcon />
              </IconButton>
              <IconButton
                aria-label={`Facebook da ${clinic.site.shortName}`}
                href={clinic.site.socials.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.socialButton}
              >
                <FacebookIcon />
              </IconButton>
              <IconButton
                aria-label={`LinkedIn da ${clinic.site.shortName}`}
                href={clinic.site.socials.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.socialButton}
              >
                <LinkedInIcon />
              </IconButton>
              <IconButton
                aria-label={`WhatsApp da ${clinic.site.shortName}`}
                href={clinic.site.whatsapp.baseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.socialButton}
              >
                <WhatsAppIcon />
              </IconButton>
            </Stack>
          </Stack>

          <Divider />

          <Typography variant="body2" color="text.secondary">
            {'\u00A9'} {year} {clinic.site.name}. Todos os direitos reservados.
          </Typography>
        </Stack>
      </Container>
    </Box>
  );
};

export default SiteFooter;
