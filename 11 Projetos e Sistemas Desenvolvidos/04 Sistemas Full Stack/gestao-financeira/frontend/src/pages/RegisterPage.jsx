import { Alert, Box, Button, Card, CardContent, Link, Stack, TextField, Typography } from "@mui/material";
import { useState } from "react";
import { Link as RouterLink, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { getApiErrorMessage } from "../services/api";
import { validateRegisterForm } from "../utils/validators";

export default function RegisterPage() {
  const navigate = useNavigate();
  const { isAuthenticated, registerUser } = useAuth();
  const [form, setForm] = useState({
    nome: "",
    email: "",
    senha: ""
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const validationError = validateRegisterForm(form);
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setSubmitting(true);
      await registerUser(form);
      navigate("/dashboard");
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Box
      display="flex"
      alignItems="center"
      justifyContent="center"
      sx={{
        minHeight: { xs: "calc(100vh - 72px)", md: "calc(100vh - 80px)" },
        px: 3,
        py: { xs: 5, md: 7 }
      }}
    >
      <Card sx={{ width: "100%", maxWidth: 460, borderRadius: 3 }}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5 }}>
            Cadastro
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            Crie sua conta para iniciar o controle financeiro.
          </Typography>

          <Box component="form" onSubmit={handleSubmit}>
            <Stack spacing={2}>
              <TextField
                name="nome"
                label="Nome completo"
                value={form.nome}
                onChange={handleChange}
                disabled={submitting}
                fullWidth
              />
              <TextField
                name="email"
                type="email"
                label="Email"
                value={form.email}
                onChange={handleChange}
                disabled={submitting}
                fullWidth
              />
              <TextField
                name="senha"
                type="password"
                label="Senha"
                value={form.senha}
                onChange={handleChange}
                disabled={submitting}
                fullWidth
                helperText="Minimo de 6 caracteres."
              />

              {error ? <Alert severity="error">{error}</Alert> : null}

              <Button type="submit" variant="contained" size="large" disabled={submitting}>
                {submitting ? "Criando conta..." : "Cadastrar"}
              </Button>

              <Typography variant="body2" color="text.secondary">
                Ja possui conta?{" "}
                <Link component={RouterLink} to="/login">
                  Fazer login
                </Link>
              </Typography>
            </Stack>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
