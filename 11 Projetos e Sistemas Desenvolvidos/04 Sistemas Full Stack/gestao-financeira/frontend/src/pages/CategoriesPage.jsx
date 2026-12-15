import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Grid,
  MenuItem,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography
} from "@mui/material";
import { useEffect, useState } from "react";
import FeedbackSnackbar from "../components/FeedbackSnackbar";
import {
  createCategory,
  deleteCategory,
  getCategories,
  updateCategory
} from "../services/categoryService";
import { getApiErrorMessage } from "../services/api";
import { validateCategoryForm } from "../utils/validators";

const EMPTY_FORM = {
  nome: "",
  tipo: "receita"
};

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [loadingList, setLoadingList] = useState(false);
  const [submittingForm, setSubmittingForm] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    loadCategories();
  }, []);

  async function loadCategories() {
    try {
      setLoadingList(true);
      const data = await getCategories();
      setCategories(data);
      setError("");
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setLoadingList(false);
    }
  }

  function resetForm() {
    setForm(EMPTY_FORM);
    setEditingId(null);
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const validationError = validateCategoryForm(form);
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setSubmittingForm(true);
      if (editingId) {
        await updateCategory(editingId, form);
        setFeedback({ severity: "success", message: "Categoria atualizada com sucesso." });
      } else {
        await createCategory(form);
        setFeedback({ severity: "success", message: "Categoria criada com sucesso." });
      }
      resetForm();
      loadCategories();
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setSubmittingForm(false);
    }
  }

  function handleEdit(category) {
    setForm({
      nome: category.nome,
      tipo: category.tipo
    });
    setEditingId(category.id);
  }

  async function handleDelete(categoryId) {
    if (!window.confirm("Deseja realmente excluir esta categoria?")) {
      return;
    }

    try {
      setDeletingId(categoryId);
      await deleteCategory(categoryId);
      setFeedback({ severity: "success", message: "Categoria removida com sucesso." });
      loadCategories();
      if (editingId === categoryId) {
        resetForm();
      }
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          Categorias
        </Typography>
        <Typography color="text.secondary">Crie e gerencie categorias de receita e despesa.</Typography>
      </Box>

      {error ? <Alert severity="error">{error}</Alert> : null}

      <Grid container spacing={2}>
        <Grid item xs={12} md={4}>
          <Card sx={{ borderRadius: 3 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>
                {editingId ? "Editar categoria" : "Nova categoria"}
              </Typography>

              <Box component="form" onSubmit={handleSubmit}>
                <Stack spacing={2}>
                  <TextField
                    label="Nome"
                    name="nome"
                    value={form.nome}
                    onChange={handleChange}
                    disabled={submittingForm}
                    fullWidth
                  />

                  <TextField
                    select
                    label="Tipo"
                    name="tipo"
                    value={form.tipo}
                    onChange={handleChange}
                    disabled={submittingForm}
                    fullWidth
                  >
                    <MenuItem value="receita">Receita</MenuItem>
                    <MenuItem value="despesa">Despesa</MenuItem>
                  </TextField>

                  <Stack direction="row" spacing={1}>
                    <Button type="submit" variant="contained" fullWidth disabled={submittingForm}>
                      {editingId ? "Atualizar" : "Criar"}
                    </Button>
                    {editingId ? (
                      <Button variant="outlined" onClick={resetForm} fullWidth disabled={submittingForm}>
                        Cancelar
                      </Button>
                    ) : null}
                  </Stack>
                </Stack>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={8}>
          <Card sx={{ borderRadius: 3 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Lista de categorias
              </Typography>
              {loadingList ? (
                <Typography color="text.secondary" sx={{ mb: 1 }}>
                  Carregando categorias...
                </Typography>
              ) : null}

              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Nome</TableCell>
                    <TableCell>Tipo</TableCell>
                    <TableCell align="right">Acoes</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {categories.map((category) => (
                    <TableRow key={category.id}>
                      <TableCell>{category.nome}</TableCell>
                      <TableCell>
                        <Chip
                          label={category.tipo}
                          color={category.tipo === "receita" ? "success" : "error"}
                          size="small"
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Stack direction="row" spacing={1} justifyContent="flex-end">
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => handleEdit(category)}
                            disabled={submittingForm || Boolean(deletingId)}
                          >
                            Editar
                          </Button>
                          <Button
                            size="small"
                            variant="outlined"
                            color="error"
                            disabled={Boolean(deletingId) || loadingList}
                            onClick={() => handleDelete(category.id)}
                          >
                            {deletingId === category.id ? "Excluindo..." : "Excluir"}
                          </Button>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
                  {categories.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} align="center">
                        Nenhuma categoria cadastrada.
                      </TableCell>
                    </TableRow>
                  ) : null}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <FeedbackSnackbar feedback={feedback} onClose={() => setFeedback(null)} />
    </Stack>
  );
}
