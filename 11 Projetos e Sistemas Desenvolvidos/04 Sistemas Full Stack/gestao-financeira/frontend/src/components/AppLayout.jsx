import {
  AppBar,
  Box,
  Button,
  Chip,
  Container,
  Stack,
  Toolbar,
  Typography
} from "@mui/material";
import { Link as RouterLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <Box
      minHeight="100vh"
      sx={{
        background:
          "radial-gradient(circle at 10% 10%, rgba(0,109,119,0.08), transparent 25%), radial-gradient(circle at 90% 20%, rgba(241,143,1,0.10), transparent 20%), linear-gradient(180deg, #f7fafc 0%, #eef3f8 100%)"
      }}
    >
      <AppBar position="static" elevation={0} sx={{ backgroundColor: "#0f172a" }}>
        <Toolbar sx={{ gap: 1.5, flexWrap: "wrap", py: 1 }}>
          <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 700 }}>
            Gestao Financeira Pessoal
          </Typography>

          <Stack direction="row" spacing={1} flexWrap="wrap">
            <Button color="inherit" component={RouterLink} to="/dashboard">
              Dashboard
            </Button>
            <Button color="inherit" component={RouterLink} to="/categorias">
              Categorias
            </Button>
            <Button color="inherit" component={RouterLink} to="/lancamentos">
              Lancamentos
            </Button>
          </Stack>

          <Chip label={user?.nome || "Usuario"} color="secondary" />
          <Button variant="outlined" color="inherit" onClick={handleLogout}>
            Sair
          </Button>
        </Toolbar>
      </AppBar>

      <Container sx={{ py: 4 }}>
        <Outlet />
      </Container>
    </Box>
  );
}
