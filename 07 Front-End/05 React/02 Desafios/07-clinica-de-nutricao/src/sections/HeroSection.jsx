import { Box, Button, Grid, Paper, Stack, Typography } from '@mui/material';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import ArrowOutwardIcon from '@mui/icons-material/ArrowOutward';
import Section from '../components/Section';
import { clinic } from '../data/clinic';
import styles from './HeroSection.module.css';

const heroStatIconByKey = {
  evidence: VerifiedOutlinedIcon,
  calendar: CalendarMonthOutlinedIcon,
  team: GroupsOutlinedIcon,
};

const getHeroStatIcon = (iconKey) => {
  const IconComponent = heroStatIconByKey[iconKey] ?? VerifiedOutlinedIcon;
  return <IconComponent />;
};

const HeroSection = () => {
  return (
    <Section id="home" className={styles.homeSection} ariaLabel="Hero da clínica">
      <Grid container spacing={{ xs: 4, md: 6 }} alignItems="center">
        <Grid item xs={12} md={6}>
          <Stack spacing={3.2} className="reveal-up">
            <Typography variant="overline" className={styles.eyebrow}>
              {clinic.hero.eyebrow}
            </Typography>

            <Typography id="home-heading" variant="h1" color="text.primary">
              {clinic.hero.title}
            </Typography>

            <Typography variant="subtitle1" color="text.secondary" className={styles.lead}>
              {clinic.hero.lead}
            </Typography>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.8}>
              <Button variant="contained" size="large" href="#contato" sx={{ px: 3.5 }}>
                {clinic.hero.primaryCta}
              </Button>
              <Button variant="outlined" size="large" href="#servicos" endIcon={<ArrowOutwardIcon />}>
                {clinic.hero.secondaryCta}
              </Button>
            </Stack>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.8}>
              {clinic.hero.stats.map((stat) => (
                <Paper key={`${stat.icon}-${stat.label}`} elevation={0} className={styles.statPaper}>
                  <Box className={styles.statIcon}>{getHeroStatIcon(stat.icon)}</Box>
                  <Typography variant="body2" fontWeight={600} color="text.primary">
                    {stat.label}
                  </Typography>
                </Paper>
              ))}
            </Stack>
          </Stack>
        </Grid>

        <Grid item xs={12} md={6}>
          <Box className={`reveal-up ${styles.visualWrap}`}>
            <Paper elevation={0} className={styles.highlightCard}>
              <Stack spacing={2.5}>
                <Typography variant="overline" className={styles.highlightEyebrow}>
                  {clinic.hero.highlight.eyebrow}
                </Typography>
                <Typography variant="h4">{clinic.hero.highlight.title}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {clinic.hero.highlight.description}
                </Typography>
                <Stack spacing={1.5}>
                  {clinic.hero.highlight.items.map((item) => (
                    <Stack key={item} direction="row" spacing={1.5} alignItems="center">
                      <Box className={styles.highlightDot} />
                      <Typography variant="body2" fontWeight={600} color="text.primary">
                        {item}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
              </Stack>
            </Paper>
          </Box>
        </Grid>
      </Grid>
    </Section>
  );
};

export default HeroSection;
