import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import ContactMailRoundedIcon from '@mui/icons-material/ContactMailRounded';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Stack from '@mui/material/Stack';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { ThemeToggle } from './ThemeToggle';

const navItems = [
  { label: 'Sobre', href: '#sobre' },
  { label: 'Stack', href: '#stack' },
  { label: 'Formação', href: '#formacao' },
  { label: 'Cursos', href: '#cursos' },
  { label: 'Projetos', href: '#projetos' },
] as const;

export function Navigation() {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const closeDrawer = () => {
    setDrawerOpen(false);
  };

  return (
    <AppBar
      aria-label="Navegação principal"
      color="transparent"
      component="nav"
      elevation={0}
      position="sticky"
      sx={{
        bgcolor: 'transparent',
        boxShadow: 'none',
        color: 'text.primary',
        pointerEvents: 'none',
        py: { xs: 1, md: 1.5 },
        top: 0,
      }}
    >
      <Container>
        <Toolbar
          disableGutters
          sx={(theme) => ({
            backdropFilter: 'blur(20px) saturate(150%)',
            bgcolor: 'rgba(255, 255, 255, 0.78)',
            border: 1,
            borderColor: 'divider',
            borderRadius: '20px',
            boxShadow: '0 12px 36px rgba(15, 23, 42, 0.08)',
            minHeight: { xs: '62px !important', md: '66px !important' },
            px: { xs: 1.25, sm: 2 },
            pointerEvents: 'auto',
            ...theme.applyStyles('dark', {
              bgcolor: 'rgba(12, 23, 40, 0.78)',
              boxShadow: '0 16px 42px rgba(0, 0, 0, 0.28)',
            }),
          })}
        >
          <Stack
            alignItems="center"
            aria-label="Voltar ao início"
            component="a"
            direction="row"
            href="#inicio"
            spacing={1.25}
            sx={{
              color: 'inherit',
              flexShrink: 0,
              textDecoration: 'none',
            }}
          >
            <Box
              aria-hidden="true"
              sx={{
                alignItems: 'center',
                background: 'linear-gradient(135deg, #2563EB 8%, #0891B2 100%)',
                borderRadius: '14px',
                boxShadow: '0 8px 20px rgba(37, 99, 235, 0.24)',
                color: '#FFFFFF',
                display: 'grid',
                fontSize: '0.875rem',
                fontWeight: 800,
                height: 42,
                letterSpacing: '-0.03em',
                placeItems: 'center',
                width: 42,
              }}
            >
              LE
            </Box>
            <Box>
              <Typography fontWeight={800} letterSpacing="-0.025em" lineHeight={1.05} variant="subtitle1">
                Luis Eduardo
              </Typography>
              <Typography color="text.secondary" display={{ xs: 'none', sm: 'block' }} lineHeight={1.2} variant="caption">
                Portfólio profissional
              </Typography>
            </Box>
          </Stack>

          <Stack alignItems="center" direction="row" spacing={0.25} sx={{ display: { xs: 'none', md: 'flex' }, ml: 'auto' }}>
            {navItems.map((item) => (
              <Button
                color="inherit"
                component="a"
                href={item.href}
                key={item.href}
                sx={{
                  color: 'text.secondary',
                  minHeight: 40,
                  px: { md: 1, lg: 1.35 },
                  '&:hover': {
                    bgcolor: 'action.hover',
                    color: 'primary.main',
                  },
                }}
              >
                {item.label}
              </Button>
            ))}
            <Button component="a" href="#contato" startIcon={<ContactMailRoundedIcon />} sx={{ ml: 0.75 }} variant="contained">
              Contato
            </Button>
            <Box sx={{ ml: 0.75 }}>
              <ThemeToggle />
            </Box>
          </Stack>

          <Stack alignItems="center" direction="row" spacing={0.5} sx={{ display: { xs: 'flex', md: 'none' }, ml: 'auto' }}>
            <ThemeToggle />
            <IconButton
              aria-controls="navigation-drawer"
              aria-expanded={drawerOpen}
              aria-label="Abrir menu"
              color="inherit"
              onClick={() => setDrawerOpen(true)}
              sx={{ height: 40, width: 40 }}
            >
              <MenuRoundedIcon />
            </IconButton>
          </Stack>
        </Toolbar>
      </Container>

      <Drawer
        anchor="right"
        onClose={closeDrawer}
        open={drawerOpen}
        slotProps={{
          paper: {
            id: 'navigation-drawer',
            sx: {
              borderLeft: 1,
              borderColor: 'divider',
              borderRadius: '20px 0 0 20px',
              p: 1.5,
              width: 'min(88vw, 320px)',
            },
          },
        }}
      >
        <Stack alignItems="center" direction="row" justifyContent="space-between" sx={{ px: 1, py: 0.75 }}>
          <Box>
            <Typography fontWeight={800}>Navegação</Typography>
            <Typography color="text.secondary" variant="caption">
              Portfólio profissional
            </Typography>
          </Box>
          <IconButton aria-label="Fechar menu" onClick={closeDrawer}>
            <CloseRoundedIcon />
          </IconButton>
        </Stack>
        <Divider sx={{ my: 1 }} />
        <List aria-label="Navegação móvel" component="nav" disablePadding>
          {navItems.map((item) => (
            <ListItemButton
              component="a"
              href={item.href}
              key={item.href}
              onClick={closeDrawer}
              sx={{ borderRadius: '14px', mb: 0.5, minHeight: 48 }}
            >
              <ListItemText primary={item.label} slotProps={{ primary: { fontWeight: 600 } }} />
            </ListItemButton>
          ))}
        </List>
        <Box sx={{ pt: 1.5 }}>
          <Button
            component="a"
            fullWidth
            href="#contato"
            onClick={closeDrawer}
            startIcon={<ContactMailRoundedIcon />}
            variant="contained"
          >
            Contato
          </Button>
        </Box>
      </Drawer>
    </AppBar>
  );
}
