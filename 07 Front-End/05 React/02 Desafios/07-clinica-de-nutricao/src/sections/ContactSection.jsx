import { Fragment } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  Grid,
  Link,
  List,
  ListItem,
  Stack,
  Typography,
} from '@mui/material';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import Section from '../components/Section';
import SectionHeader from '../components/SectionHeader';
import { clinic } from '../data/clinic';
import ContactForm from '../features/contact/ContactForm';
import styles from './ContactSection.module.css';

const contactItems = [
  {
    key: 'phone',
    icon: <PhoneIcon />,
    label: clinic.contact.phoneLabel,
    value: (
      <Link
        href={clinic.site.phoneHref}
        aria-label={`${clinic.contact.phoneLabel}: ${clinic.site.phoneDisplay}`}
        sx={{ textDecoration: 'underline' }}
      >
        {clinic.site.phoneDisplay}
      </Link>
    ),
  },
  {
    key: 'email',
    icon: <EmailIcon />,
    label: clinic.contact.emailLabel,
    value: (
      <Link
        href={clinic.site.emailHref}
        aria-label={`${clinic.contact.emailLabel}: ${clinic.site.email}`}
        sx={{ textDecoration: 'underline' }}
      >
        {clinic.site.email}
      </Link>
    ),
  },
  {
    key: 'address',
    icon: <LocationOnIcon />,
    label: clinic.contact.addressLabel,
    value: (
      <Link
        href={clinic.site.mapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={clinic.contact.mapAriaLabel}
        sx={{ textDecoration: 'underline' }}
      >
        {clinic.site.address}
      </Link>
    ),
  },
  {
    key: 'hours',
    icon: <AccessTimeIcon />,
    label: clinic.contact.hoursLabel,
    value: clinic.contact.hoursValue,
  },
];

const ContactSection = () => {
  return (
    <Section id="contato" labelledBy="contato-heading">
      <Grid container spacing={{ xs: 4, md: 6 }} alignItems="stretch">
        <Grid item xs={12} lg={5}>
          <Stack spacing={3} className="reveal-up">
            <SectionHeader
              id="contato-heading"
              eyebrow={clinic.contact.eyebrow}
              title={clinic.contact.title}
              subtitle={clinic.contact.subtitle}
            />

            <Card className={`surface-card ${styles.infoCard}`}>
              <CardContent className="surface-card-content">
                <Stack spacing={2.5}>
                  <Box>
                    <Typography variant="h5" gutterBottom>
                      {clinic.contact.infoTitle}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {clinic.contact.infoDescription}
                    </Typography>
                  </Box>

                  <List disablePadding className={styles.contactList}>
                    {contactItems.map((item, index) => (
                      <Fragment key={item.key}>
                        <ListItem disableGutters className={styles.contactItem}>
                          <Box className={styles.infoIcon}>{item.icon}</Box>
                          <Box className={styles.contactText}>
                            <Typography variant="body1" fontWeight={600} color="text.primary">
                              {item.value}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {item.label}
                            </Typography>
                          </Box>
                        </ListItem>
                        {index < contactItems.length - 1 && <Divider component="li" />}
                      </Fragment>
                    ))}
                  </List>

                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                    <Button
                      component="a"
                      href={clinic.site.whatsapp.baseUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="contained"
                      startIcon={<WhatsAppIcon />}
                      aria-label={`${clinic.contact.whatsappButtonLabel} (${clinic.site.phoneDisplay})`}
                    >
                      {clinic.contact.whatsappButtonLabel}
                    </Button>
                    <Button
                      component="a"
                      href={clinic.site.emailHref}
                      variant="outlined"
                      startIcon={<EmailIcon />}
                      aria-label={`${clinic.contact.emailButtonLabel} (${clinic.site.email})`}
                    >
                      {clinic.contact.emailButtonLabel}
                    </Button>
                  </Stack>

                  <Typography variant="body2" color="text.secondary">
                    {clinic.contact.onlineSupportNote}
                  </Typography>
                </Stack>
              </CardContent>
            </Card>
          </Stack>
        </Grid>

        <Grid item xs={12} lg={7}>
          <ContactForm />
        </Grid>
      </Grid>
    </Section>
  );
};

export default ContactSection;
