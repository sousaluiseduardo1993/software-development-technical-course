import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

type SectionHeaderProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
};

export function SectionHeader({ eyebrow, title, description, align = 'left' }: SectionHeaderProps) {
  return (
    <Stack spacing={1.5} sx={{ maxWidth: 760, mx: align === 'center' ? 'auto' : 0, textAlign: align }}>
      {eyebrow ? (
        <Stack
          alignItems="center"
          direction="row"
          spacing={1}
          sx={{ alignSelf: align === 'center' ? 'center' : 'flex-start' }}
        >
          <Box
            aria-hidden="true"
            sx={{
              bgcolor: 'secondary.main',
              borderRadius: '999px',
              boxShadow: '0 0 0 5px rgba(8, 145, 178, 0.1)',
              height: 7,
              width: 7,
            }}
          />
          <Typography color="primary" fontWeight={800} letterSpacing="0.08em" textTransform="uppercase" variant="overline">
            {eyebrow}
          </Typography>
        </Stack>
      ) : null}
      <Typography color="text.primary" sx={{ letterSpacing: '-0.035em', maxWidth: 720 }} variant="h2">
        {title}
      </Typography>
      {description ? (
        <Typography color="text.secondary" sx={{ fontSize: { xs: '1rem', md: '1.075rem' }, maxWidth: 700 }} variant="body1">
          {description}
        </Typography>
      ) : null}
    </Stack>
  );
}
