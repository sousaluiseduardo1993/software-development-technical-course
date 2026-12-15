import { Alert, Box, Button, Card, CardContent, Link, Stack, TextField, Typography } from "@mui/material";
import { useState } from "react";
import { Link as RouterLink, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { getApiErrorMessage } from "../services/api";
import { validateLoginForm } from "../utils/validators";

export default function LoginPage() {
  const navigate = useNavigate();
  const { isAuthenticated, loginUser } = useAuth();
  const [form, setForm] = useState({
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

    const validationError = validateLoginForm(form);
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setSubmitting(true);
      await loginUser(form);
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
      <Card sx={{ width: "100%", maxWidth: 430, borderRadius: 3 }}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5 }}>
            Login
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            Entre para gerenciar suas financas.
          </Typography>

          <Box component="form" onSubmit={handleSubmit}>
            <Stack spacing={2}>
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
              />

              {error ? <Alert severity="error">{error}</Alert> : null}

              <Button type="submit" variant="contained" size="large" disabled={submitting}>
                {submitting ? "Entrando..." : "Entrar"}
              </Button>

              <Typography variant="body2" color="text.secondary">
                Nao possui conta?{" "}
                <Link component={RouterLink} to="/cadastro">
                  Cadastre-se
                </Link>
              </Typography>
            </Stack>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
