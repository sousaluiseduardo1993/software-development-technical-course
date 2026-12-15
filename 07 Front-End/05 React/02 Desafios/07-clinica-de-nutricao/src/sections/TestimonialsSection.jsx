import { Box, Card, CardContent, Grid, Rating, Stack, Typography } from '@mui/material';
import FormatQuoteIcon from '@mui/icons-material/FormatQuote';
import Section from '../components/Section';
import SectionHeader from '../components/SectionHeader';
import { clinic } from '../data/clinic';
import styles from './TestimonialsSection.module.css';

const TestimonialsSection = () => {
  return (
    <Section id="depoimentos" labelledBy="depoimentos-heading">
      <SectionHeader
        id="depoimentos-heading"
        align="center"
        eyebrow={clinic.testimonials.eyebrow}
        title={clinic.testimonials.title}
        subtitle={clinic.testimonials.subtitle}
      />

      <Grid container spacing={{ xs: 2, md: 3 }} className="section-grid">
        {clinic.testimonials.items.map((testimonial) => (
          <Grid key={testimonial.name} item xs={12} md={4}>
            <Card className={`reveal-up surface-card surface-card-lift ${styles.testimonialCard}`}>
              <CardContent className="surface-card-content">
                <Stack spacing={2.5}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Box className={styles.quoteIconWrap}>
                      <FormatQuoteIcon />
                    </Box>
                    <Rating value={5} readOnly size="small" />
                  </Stack>

                  <Typography variant="body1" color="text.secondary" className={styles.quoteText}>
                    "{testimonial.quote}"
                  </Typography>

                  <Typography variant="subtitle2" color="text.primary" fontWeight={700}>
                    {testimonial.name}
                  </Typography>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Section>
  );
};

export default TestimonialsSection;
