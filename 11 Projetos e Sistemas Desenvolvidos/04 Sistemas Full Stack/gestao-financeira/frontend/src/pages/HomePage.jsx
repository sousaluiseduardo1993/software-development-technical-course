import CategoryOutlinedIcon from "@mui/icons-material/CategoryOutlined";
import InsightsOutlinedIcon from "@mui/icons-material/InsightsOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import SecurityOutlinedIcon from "@mui/icons-material/SecurityOutlined";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Grid,
  Paper,
  Stack,
  Typography
} from "@mui/material";
import { useEffect } from "react";
import { Link as RouterLink, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const featureCards = [
  {
    icon: <SecurityOutlinedIcon color="primary" />,
    title: "Autenticacao segura",
    description: "Sessao autenticada com JWT para manter acesso protegido."
  },
  {
    icon: <CategoryOutlinedIcon color="primary" />,
    title: "Categorias organizadas",
    description: "Estruture receitas e despesas em categorias que fazem sentido para voce."
  },
  {
    icon: <ReceiptLongOutlinedIcon color="primary" />,
    title: "Lancamentos completos",
    description: "Registre entradas e saidas com filtros por periodo, tipo e categoria."
  },
  {
    icon: <InsightsOutlinedIcon color="primary" />,
    title: "Resumo do periodo",
    description: "Visualize consolidado financeiro para tomar decisoes com mais clareza."
  }
];

const flowSteps = [
  {
    title: "1. Crie sua conta",
    description: "Cadastre-se em segundos para acessar seu painel financeiro pessoal."
  },
  {
    title: "2. Organize categorias",
    description: "Defina categorias para separar gastos e ganhos com padrao consistente."
  },
  {
    title: "3. Acompanhe resultados",
    description: "Registre lancamentos e monitore o resumo para ajustar seu planejamento."
  }
];

export default function HomePage() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  useEffect(() => {
    if (!location.hash) {
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }

    const sectionId = location.hash.replace("#", "");
    const section = document.getElementById(sectionId);

    if (section) {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [location.hash]);

  return (
    <Box pb={{ xs: 7, md: 10 }}>
      <Container maxWidth="lg">
        <Grid container spacing={{ xs: 4, md: 6 }} alignItems="center" sx={{ pt: { xs: 6, md: 10 } }}>
          <Grid item xs={12} md={7}>
            <Chip
              label="Planejamento financeiro pessoal"
              color="primary"
              variant="outlined"
              sx={{ mb: 2, fontWeight: 600 }}
            />
            <Typography variant="h3" component="h1" sx={{ mb: 2 }}>
              Centralize receitas e despesas em um unico painel.
            </Typography>
            <Typography variant="h6" color="text.secondary" sx={{ mb: 4, maxWidth: 620 }}>
              Organize categorias, registre lancamentos e acompanhe seu resumo com uma experiencia
              simples e responsiva.
            </Typography>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <Button component={RouterLink} to="/cadastro" variant="contained" size="large">
                Criar conta
              </Button>
              <Button component={RouterLink} to="/login" variant="outlined" size="large">
                Entrar
              </Button>
            </Stack>
          </Grid>

          <Grid item xs={12} md={5}>
            <Paper
              elevation={0}
              sx={{
                p: { xs: 3, md: 4 },
                borderRadius: 4,
                border: "1px solid",
                borderColor: "divider",
                background:
                  "linear-gradient(160deg, rgba(15,23,42,0.96) 0%, rgba(3,105,161,0.95) 60%, rgba(234,88,12,0.92) 100%)",
                color: "#f8fafc"
              }}
            >
              <Typography variant="h6" sx={{ mb: 2 }}>
                Por que usar agora
              </Typography>
              <Stack spacing={1.2}>
                <Typography>Controle diario de entradas e saidas.</Typography>
                <Typography>Visao consolidada para planejar o proximo mes.</Typography>
                <Typography>Fluxo rapido para cadastrar e consultar dados.</Typography>
              </Stack>
            </Paper>
          </Grid>
        </Grid>
      </Container>

      <Container
        id="recursos"
        maxWidth="lg"
        sx={{ pt: { xs: 7, md: 10 }, scrollMarginTop: { xs: "88px", md: "96px" } }}
      >
        <Typography variant="h4" sx={{ mb: 1 }}>
          Recursos principais
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 4 }}>
          Ferramentas essenciais para facilitar seu controle financeiro.
        </Typography>

        <Grid container spacing={3}>
          {featureCards.map((feature) => (
            <Grid item xs={12} sm={6} key={feature.title}>
              <Card sx={{ height: "100%", borderRadius: 3 }}>
                <CardContent sx={{ p: 3 }}>
                  <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
                    {feature.icon}
                    <Typography variant="h6">{feature.title}</Typography>
                  </Stack>
                  <Typography color="text.secondary">{feature.description}</Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      <Container
        id="como-funciona"
        maxWidth="lg"
        sx={{ pt: { xs: 7, md: 10 }, scrollMarginTop: { xs: "88px", md: "96px" } }}
      >
        <Typography variant="h4" sx={{ mb: 1 }}>
          Como funciona
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 4 }}>
          Em poucos passos voce configura e acompanha toda sua movimentacao.
        </Typography>

        <Grid container spacing={3}>
          {flowSteps.map((step) => (
            <Grid item xs={12} md={4} key={step.title}>
              <Card sx={{ height: "100%", borderRadius: 3 }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" sx={{ mb: 1 }}>
                    {step.title}
                  </Typography>
                  <Typography color="text.secondary">{step.description}</Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      <Container maxWidth="lg" sx={{ pt: { xs: 7, md: 10 } }}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, md: 5 },
            borderRadius: 4,
            border: "1px solid",
            borderColor: "divider",
            background:
              "radial-gradient(circle at top right, rgba(0,109,119,0.15), transparent 45%), linear-gradient(135deg, rgba(255,255,255,0.96) 0%, rgba(241,245,249,0.96) 100%)"
          }}
        >
          <Typography variant="h5" sx={{ mb: 1.5 }}>
            Comece hoje seu controle financeiro.
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            Crie sua conta e acompanhe seus resultados em um painel unico.
          </Typography>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <Button variant="contained" component={RouterLink} to="/cadastro">
              Criar conta gratis
            </Button>
            <Button variant="outlined" component={RouterLink} to="/login">
              Ja tenho conta
            </Button>
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
}
