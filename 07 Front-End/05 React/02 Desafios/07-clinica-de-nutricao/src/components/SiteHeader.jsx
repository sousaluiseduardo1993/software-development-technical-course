import { useState } from 'react';
import {
  AppBar,
  Box,
  Button,
  Container,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Stack,
  Toolbar,
  Typography,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import { clinic } from '../data/clinic';
import styles from './SiteHeader.module.css';

const SiteHeader = () => {
  const [open, setOpen] = useState(false);

  const handleToggle = (nextOpen) => () => {
    setOpen(nextOpen);
  };

  return (
    <AppBar position="fixed">
      <Container maxWidth="lg">
        <Toolbar disableGutters className={styles.toolbar}>
          <Typography variant="h5" component="a" href="#home" className={styles.brand}>
            {clinic.site.shortName}
          </Typography>

          <Box component="nav" aria-label="Navegação principal" className={styles.nav}>
            <Stack direction="row" spacing={1}>
              {clinic.navigation.map((item) => (
                <Button
                  key={item.href}
                  href={item.href}
                  color="inherit"
                  component="a"
                  className={styles.navButton}
                >
                  {item.label}
                </Button>
              ))}
            </Stack>
          </Box>

          <Stack direction="row" spacing={1.2} className={styles.navActions}>
            <Button variant="contained" href="#contato" sx={{ px: 3 }}>
              {clinic.hero.primaryCta}
            </Button>
          </Stack>

          <IconButton
            color="inherit"
            onClick={handleToggle(true)}
            className={styles.mobileMenuButton}
            aria-label="Abrir menu"
            sx={{
              display: { xs: 'inline-flex', md: 'none' },
            }}
          >
            <MenuIcon />
          </IconButton>
        </Toolbar>
      </Container>

      <Drawer
        anchor="right"
        open={open}
        onClose={handleToggle(false)}
        PaperProps={{ className: styles.drawerPaper }}
      >
        <Box className={styles.drawerContent}>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            className={styles.drawerHeader}
          >
            <Typography variant="h6" className={styles.drawerTitle}>
              {clinic.site.shortName}
            </Typography>
            <IconButton onClick={handleToggle(false)} aria-label="Fechar menu">
              <CloseIcon />
            </IconButton>
          </Stack>

          <List className={styles.drawerList}>
            {clinic.navigation.map((item) => (
              <ListItemButton
                key={item.href}
                component="a"
                href={item.href}
                onClick={handleToggle(false)}
                className={styles.drawerListItem}
              >
                <ListItemText primary={item.label} primaryTypographyProps={{ fontWeight: 600 }} />
              </ListItemButton>
            ))}
          </List>

          <Button
            variant="contained"
            href="#contato"
            fullWidth
            sx={{ mt: 3 }}
            onClick={handleToggle(false)}
          >
            {clinic.hero.primaryCta}
          </Button>
        </Box>
      </Drawer>
    </AppBar>
  );
};

export default SiteHeader;
