import { Avatar, Card, CardContent, Chip, Grid, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import Section from '../components/Section';
import SectionHeader from '../components/SectionHeader';
import { clinic } from '../data/clinic';
import styles from './ProfessionalsSection.module.css';

const getInitials = (name) =>
  name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('');

const ProfessionalsSection = () => {
  const avatarSx = (theme) => ({
    width: { xs: '72vw', sm: '58vw', md: '78%', lg: '82%' },
    minWidth: 160,
    maxWidth: 320,
    aspectRatio: '1 / 1',
    height: 'auto',
    display: 'block',
    marginInline: 'auto',
    border: `3px solid ${alpha(theme.palette.background.paper, 0.96)}`,
    boxShadow: `0 18px 34px ${alpha(theme.palette.primary.dark, 0.16)}`,
    background: `linear-gradient(180deg, ${alpha(theme.palette.secondary.main, 0.26)} 0%, ${alpha(
      theme.palette.primary.light,
      0.18,
    )} 100%)`,
    color: theme.palette.primary.dark,
    fontSize: { xs: '2.1rem', md: '2.6rem' },
    fontWeight: 700,
    '& .MuiAvatar-img': {
      objectFit: 'cover',
      objectPosition: 'center 24%',
    },
  });

  return (
    <Section id="equipe" labelledBy="equipe-heading">
      <SectionHeader
        id="equipe-heading"
        eyebrow={clinic.professionals.eyebrow}
        title={clinic.professionals.title}
        subtitle={clinic.professionals.subtitle}
      />

      <Grid container spacing={{ xs: 2, md: 3 }} className="section-grid">
        {clinic.professionals.items.map((professional) => (
          <Grid key={professional.name} item xs={12} md={4}>
            <Card className={`reveal-up surface-card surface-card-lift ${styles.professionalCard}`}>
              <CardContent className={`surface-card-content ${styles.cardContent}`}>
                <Stack spacing={2.3} alignItems="center" className={styles.contentStack}>
                  <Avatar
                    src={professional.image.src}
                    alt={professional.image.alt}
                    imgProps={{ loading: 'lazy', decoding: 'async' }}
                    className={styles.avatar}
                    sx={avatarSx}
                  >
                    {getInitials(professional.name)}
                  </Avatar>

                  <Stack spacing={1} alignItems="center" textAlign="center" className={styles.textContent}>
                    <Typography variant="h5">{professional.name}</Typography>
                    <Chip
                      label={professional.specialty}
                      size="small"
                      className={styles.specialtyChip}
                      sx={{ alignSelf: 'center' }}
                    />
                    <Typography variant="body2" color="text.secondary">
                      {professional.bio}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {clinic.professionals.inPersonNote}
                    </Typography>
                  </Stack>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Section>
  );
};

export default ProfessionalsSection;
