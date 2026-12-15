import { Box, Card, CardContent, Divider, Grid, Stack, Typography } from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import Section from '../components/Section';
import SectionHeader from '../components/SectionHeader';
import { clinic } from '../data/clinic';
import styles from './AboutSection.module.css';

const AboutSection = () => {
  return (
    <Section id="sobre" labelledBy="sobre-heading">
      <Grid container spacing={{ xs: 4, md: 6 }} alignItems="center">
        <Grid item xs={12} md={6}>
          <Stack spacing={3} className="reveal-up">
            <SectionHeader
              id="sobre-heading"
              eyebrow={clinic.about.eyebrow}
              title={clinic.about.title}
              subtitle={clinic.about.subtitle}
            />
            <Typography variant="body1" color="text.secondary">
              {clinic.about.description}
            </Typography>
          </Stack>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card className={`reveal-up surface-card ${styles.card}`}>
            <CardContent className="surface-card-content">
              <Stack spacing={3}>
                {clinic.about.pillars.map((pillar, index) => (
                  <Box key={pillar.title}>
                    <Stack direction="row" spacing={2} alignItems="flex-start">
                      <Box className={styles.pillarIcon}>
                        <CheckCircleOutlineIcon />
                      </Box>

                      <Box>
                        <Typography variant="h5" color="text.primary" gutterBottom>
                          {pillar.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {pillar.description}
                        </Typography>
                      </Box>
                    </Stack>
                    {index < clinic.about.pillars.length - 1 && <Divider className={styles.pillarDivider} />}
                  </Box>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Section>
  );
};

export default AboutSection;
