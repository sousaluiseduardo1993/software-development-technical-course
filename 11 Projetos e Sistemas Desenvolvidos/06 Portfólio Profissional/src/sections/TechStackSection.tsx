import BugReportRoundedIcon from '@mui/icons-material/BugReportRounded';
import CloudQueueRoundedIcon from '@mui/icons-material/CloudQueueRounded';
import DataObjectRoundedIcon from '@mui/icons-material/DataObjectRounded';
import InsightsRoundedIcon from '@mui/icons-material/InsightsRounded';
import WebRoundedIcon from '@mui/icons-material/WebRounded';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { AnimatedSection } from '../components/AnimatedSection';
import { SectionHeader } from '../components/SectionHeader';
import { technologyCategories } from '../data/portfolio';

const categoryIcons = [WebRoundedIcon, DataObjectRoundedIcon, InsightsRoundedIcon, BugReportRoundedIcon, CloudQueueRoundedIcon];

const desktopSpans = [7, 5, 4, 4, 4] as const;

export function TechStackSection() {
  return (
    <AnimatedSection
      id="stack"
      sx={{
        background:
          'linear-gradient(180deg, rgba(37, 99, 235, 0.045), rgba(34, 211, 238, 0.025) 48%, transparent)',
        borderBlock: 1,
        borderColor: 'divider',
        py: { xs: 8, md: 12 },
      }}
    >
      <Container>
        <Stack spacing={{ xs: 4, md: 5 }}>
          <SectionHeader
            eyebrow="Stack tecnológica"
            title="Tecnologias organizadas por área de atuação"
            description="Base prática para desenvolvimento web, integrações, dados, BI, testes e ambientes de publicação."
          />

          <Box
            sx={{
              display: 'grid',
              gap: { xs: 2, md: 2.5 },
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(12, minmax(0, 1fr))' },
            }}
          >
            {technologyCategories.map((category, index) => {
              const Icon = categoryIcons[index] ?? DataObjectRoundedIcon;

              return (
                <Card
                  key={category.title}
                  variant="outlined"
                  sx={{
                    bgcolor: 'background.paper',
                    gridColumn: {
                      xs: '1',
                      sm: index === technologyCategories.length - 1 ? '1 / -1' : 'span 1',
                      md: 'span ' + (desktopSpans[index] ?? 4),
                    },
                    height: '100%',
                    transition: 'border-color 180ms ease, transform 180ms ease, box-shadow 180ms ease',
                    '&:hover': {
                      borderColor: 'primary.main',
                      boxShadow: '0 18px 44px rgba(15, 23, 42, 0.08)',
                      transform: 'translateY(-2px)',
                    },
                  }}
                >
                  <CardContent sx={{ p: { xs: 2.5, sm: 3 }, '&:last-child': { pb: { xs: 2.5, sm: 3 } } }}>
                    <Stack spacing={2.4}>
                      <Stack alignItems="center" direction="row" spacing={1.5}>
                        <Box
                          sx={{
                            alignItems: 'center',
                            background: index === 0 ? 'linear-gradient(135deg, #2563eb, #0891b2)' : 'rgba(37, 99, 235, 0.1)',
                            borderRadius: '14px',
                            color: index === 0 ? '#ffffff' : 'primary.main',
                            display: 'inline-flex',
                            flex: '0 0 auto',
                            height: 46,
                            justifyContent: 'center',
                            width: 46,
                          }}
                        >
                          <Icon fontSize="small" />
                        </Box>
                        <Typography component="h3" variant="h5">
                          {category.title}
                        </Typography>
                      </Stack>

                      <Stack direction="row" flexWrap="wrap" gap={1}>
                        {category.items.map((item) => (
                          <Chip key={item} label={item} size="small" variant="outlined" />
                        ))}
                      </Stack>
                    </Stack>
                  </CardContent>
                </Card>
              );
            })}
          </Box>
        </Stack>
      </Container>
    </AnimatedSection>
  );
}
