import MenuIcon from "@mui/icons-material/Menu";
import {
  AppBar,
  Box,
  Button,
  Container,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Stack,
  Toolbar,
  Typography
} from "@mui/material";
import { useEffect, useState } from "react";
import { Link as RouterLink, Outlet, useLocation } from "react-router-dom";

const sectionLinks = [
  { label: "Inicio", to: "/" },
  { label: "Recursos", to: "/#recursos" },
  { label: "Como funciona", to: "/#como-funciona" }
];

const authLinks = [
  { label: "Entrar", to: "/login" },
  { label: "Criar conta", to: "/cadastro" }
];

export default function PublicLayout() {
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname, location.hash]);

  return (
    <Box
      minHeight="100vh"
      sx={{
        background:
          "radial-gradient(circle at top right, rgba(0,109,119,0.16), transparent 30%), radial-gradient(circle at 10% 40%, rgba(227,100,20,0.16), transparent 25%), linear-gradient(180deg, #f7fafc 0%, #edf2f7 100%)"
      }}
    >
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          backgroundColor: "rgba(15,23,42,0.95)",
          backdropFilter: "blur(6px)",
          borderBottom: "1px solid rgba(226,232,240,0.2)"
        }}
      >
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ minHeight: { xs: 72, md: 80 }, gap: 2 }}>
            <Typography
              component={RouterLink}
              to="/"
              variant="h6"
              sx={{
                textDecoration: "none",
                color: "inherit",
                fontWeight: 700,
                flexGrow: 1
              }}
            >
              Gestao Financeira
            </Typography>

            <Stack direction="row" spacing={1} sx={{ display: { xs: "none", md: "flex" } }}>
              {sectionLinks.map((link) => (
                <Button key={link.to} color="inherit" component={RouterLink} to={link.to}>
                  {link.label}
                </Button>
              ))}
            </Stack>

            <Stack direction="row" spacing={1} sx={{ display: { xs: "none", md: "flex" } }}>
              <Button color="inherit" component={RouterLink} to="/login">
                Entrar
              </Button>
              <Button
                variant="contained"
                color="secondary"
                component={RouterLink}
                to="/cadastro"
                sx={{ color: "#0f172a", fontWeight: 700 }}
              >
                Criar conta
              </Button>
            </Stack>

            <IconButton
              color="inherit"
              edge="end"
              sx={{ display: { xs: "inline-flex", md: "none" } }}
              onClick={() => setDrawerOpen(true)}
              aria-label="Abrir navegacao"
            >
              <MenuIcon />
            </IconButton>
          </Toolbar>
        </Container>
      </AppBar>

      <Drawer
        anchor="right"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        sx={{ display: { xs: "block", md: "none" } }}
      >
        <Box sx={{ width: 280 }}>
          <Box sx={{ px: 2, py: 2 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              Gestao Financeira
            </Typography>
          </Box>
          <Divider />

          <List>
            {sectionLinks.map((link) => (
              <ListItemButton key={link.to} component={RouterLink} to={link.to}>
                <ListItemText primary={link.label} />
              </ListItemButton>
            ))}
          </List>

          <Divider />

          <List>
            {authLinks.map((link) => (
              <ListItemButton key={link.to} component={RouterLink} to={link.to}>
                <ListItemText primary={link.label} />
              </ListItemButton>
            ))}
          </List>
        </Box>
      </Drawer>

      <Box component="main">
        <Outlet />
      </Box>
    </Box>
  );
}
