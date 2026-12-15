import { Box, Card, CardContent, Chip, Stack, Typography } from '@mui/material';
import styles from './InfoCard.module.css';

const InfoCard = ({ icon, title, description, chips = [] }) => {
  return (
    <Card className={`reveal-up surface-card surface-card-lift ${styles.card}`}>
      <CardContent className="surface-card-content">
        <Stack spacing={2.2}>
          <Box className={styles.iconWrap}>{icon}</Box>
          <Typography variant="h5" color="text.primary">
            {title}
          </Typography>
          <Typography variant="body2" color="text.secondary" className={styles.description}>
            {description}
          </Typography>
          {chips.length > 0 && (
            <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
              {chips.map((chip) => (
                <Chip key={chip} label={chip} size="small" className={styles.chip} />
              ))}
            </Stack>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
};

export default InfoCard;
