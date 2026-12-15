import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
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
import { useEffect, useMemo, useState } from "react";
import FeedbackSnackbar from "../components/FeedbackSnackbar";
import { getCategories } from "../services/categoryService";
import { getApiErrorMessage } from "../services/api";
import {
  createTransaction,
  deleteTransaction,
  getTransactions,
  updateTransaction
} from "../services/transactionService";
import { formatCurrency, formatDate, getCurrentMonthRange } from "../utils/formatters";
import { validateTransactionForm } from "../utils/validators";

const EMPTY_TRANSACTION_FORM = {
  descricao: "",
  valor: "",
  tipo: "despesa",
  data_lancamento: "",
  categoria_id: ""
};

const EMPTY_FILTERS = {
  ...getCurrentMonthRange(),
  categoriaId: "",
  tipo: ""
};

export default function TransactionsPage() {
  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [transactionForm, setTransactionForm] = useState(EMPTY_TRANSACTION_FORM);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [loadingList, setLoadingList] = useState(false);
  const [submittingForm, setSubmittingForm] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    loadCategories();
    loadTransactions(EMPTY_FILTERS);
  }, []);

  const filteredCategoriesByType = useMemo(
    () => categories.filter((category) => category.tipo === transactionForm.tipo),
    [categories, transactionForm.tipo]
  );
  const hasCategoriesForSelectedType = filteredCategoriesByType.length > 0;
  const noCategoriesForTypeMessage =
    transactionForm.tipo === "receita"
      ? "Nenhuma categoria de receita cadastrada."
      : "Nenhuma categoria de despesa cadastrada.";

  async function loadCategories() {
    try {
      const data = await getCategories();
      setCategories(data);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    }
  }

  async function loadTransactions(activeFilters) {
    try {
      setLoadingList(true);
      setError("");

      const params = {};
      if (activeFilters.startDate) params.startDate = activeFilters.startDate;
      if (activeFilters.endDate) params.endDate = activeFilters.endDate;
      if (activeFilters.categoriaId) params.categoriaId = activeFilters.categoriaId;
      if (activeFilters.tipo) params.tipo = activeFilters.tipo;

      const data = await getTransactions(params);
      setTransactions(data.items || []);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setLoadingList(false);
    }
  }

  function resetForm() {
    setTransactionForm(EMPTY_TRANSACTION_FORM);
    setEditingId(null);
  }

  function handleTransactionFormChange(event) {
    const { name, value } = event.target;

    if (name === "tipo") {
      setTransactionForm((previous) => ({
        ...previous,
        tipo: value,
        categoria_id: ""
      }));
      return;
    }

    setTransactionForm((previous) => ({ ...previous, [name]: value }));
  }

  function handleFilterChange(event) {
    const { name, value } = event.target;
    setFilters((previous) => ({ ...previous, [name]: value }));
  }

  async function handleTransactionSubmit(event) {
    event.preventDefault();
    setError("");

    const validationError = validateTransactionForm(transactionForm);
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setSubmittingForm(true);
      const payload = {
        ...transactionForm,
        categoria_id: Number(transactionForm.categoria_id),
        valor: Number(transactionForm.valor)
      };

      if (editingId) {
        await updateTransaction(editingId, payload);
        setFeedback({ severity: "success", message: "Lancamento atualizado com sucesso." });
      } else {
        await createTransaction(payload);
        setFeedback({ severity: "success", message: "Lancamento criado com sucesso." });
      }

      resetForm();
      loadTransactions(filters);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setSubmittingForm(false);
    }
  }

  function handleEdit(transaction) {
    setEditingId(transaction.id);
    setTransactionForm({
      descricao: transaction.descricao,
      valor: String(transaction.valor),
      tipo: transaction.tipo,
      data_lancamento: transaction.data_lancamento,
      categoria_id: String(transaction.categoria_id)
    });
  }

  async function handleDelete(transactionId) {
    if (!window.confirm("Deseja realmente excluir este lancamento?")) {
      return;
    }

    try {
      setDeletingId(transactionId);
      await deleteTransaction(transactionId);
      setFeedback({ severity: "success", message: "Lancamento removido com sucesso." });
      loadTransactions(filters);

      if (editingId === transactionId) {
        resetForm();
      }
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setDeletingId(null);
    }
  }

  function handleFilterSubmit(event) {
    event.preventDefault();
    loadTransactions(filters);
  }

  function clearFilters() {
    setFilters(EMPTY_FILTERS);
    loadTransactions(EMPTY_FILTERS);
  }

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          Lancamentos
        </Typography>
        <Typography color="text.secondary">Registre receitas e despesas com filtros avancados.</Typography>
      </Box>

      {error ? <Alert severity="error">{error}</Alert> : null}

      <Card sx={{ borderRadius: 3 }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>
            Filtros
          </Typography>
          <Box component="form" onSubmit={handleFilterSubmit}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  type="date"
                  label="Data inicial"
                  name="startDate"
                  value={filters.startDate}
                  onChange={handleFilterChange}
                  InputLabelProps={{ shrink: true }}
                  disabled={loadingList}
                  fullWidth
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  type="date"
                  label="Data final"
                  name="endDate"
                  value={filters.endDate}
                  onChange={handleFilterChange}
                  InputLabelProps={{ shrink: true }}
                  disabled={loadingList}
                  fullWidth
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  select
                  label="Categoria"
                  name="categoriaId"
                  value={filters.categoriaId}
                  onChange={handleFilterChange}
                  disabled={loadingList}
                  fullWidth
                >
                  <MenuItem value="">Todas</MenuItem>
                  {categories.map((category) => (
                    <MenuItem key={category.id} value={String(category.id)}>
                      {category.nome} ({category.tipo})
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  select
                  label="Tipo"
                  name="tipo"
                  value={filters.tipo}
                  onChange={handleFilterChange}
                  disabled={loadingList}
                  fullWidth
                >
                  <MenuItem value="">Todos</MenuItem>
                  <MenuItem value="receita">Receita</MenuItem>
                  <MenuItem value="despesa">Despesa</MenuItem>
                </TextField>
              </Grid>
            </Grid>
            <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
              <Button type="submit" variant="contained" disabled={loadingList}>
                Aplicar filtros
              </Button>
              <Button variant="outlined" onClick={clearFilters} disabled={loadingList}>
                Limpar
              </Button>
            </Stack>
          </Box>
        </CardContent>
      </Card>

      <Grid container spacing={2}>
        <Grid item xs={12} lg={4}>
          <Card sx={{ borderRadius: 3 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>
                {editingId ? "Editar lancamento" : "Novo lancamento"}
              </Typography>

              <Box component="form" onSubmit={handleTransactionSubmit}>
                <Stack spacing={2}>
                  <TextField
                    label="Descricao"
                    name="descricao"
                    value={transactionForm.descricao}
                    onChange={handleTransactionFormChange}
                    disabled={submittingForm}
                    fullWidth
                  />
                  <TextField
                    label="Valor"
                    name="valor"
                    type="number"
                    inputProps={{ min: 0.01, step: 0.01 }}
                    value={transactionForm.valor}
                    onChange={handleTransactionFormChange}
                    disabled={submittingForm}
                    fullWidth
                  />
                  <TextField
                    select
                    label="Tipo"
                    name="tipo"
                    value={transactionForm.tipo}
                    onChange={handleTransactionFormChange}
                    disabled={submittingForm}
                    fullWidth
                  >
                    <MenuItem value="receita">Receita</MenuItem>
                    <MenuItem value="despesa">Despesa</MenuItem>
                  </TextField>
                  <TextField
                    type="date"
                    label="Data do lancamento"
                    name="data_lancamento"
                    value={transactionForm.data_lancamento}
                    onChange={handleTransactionFormChange}
                    InputLabelProps={{ shrink: true }}
                    disabled={submittingForm}
                    fullWidth
                  />
                  <TextField
                    select
                    label="Categoria"
                    name="categoria_id"
                    value={transactionForm.categoria_id}
                    onChange={handleTransactionFormChange}
                    disabled={submittingForm || !hasCategoriesForSelectedType}
                    helperText={!hasCategoriesForSelectedType ? noCategoriesForTypeMessage : " "}
                    fullWidth
                  >
                    {hasCategoriesForSelectedType ? (
                      <MenuItem value="">Selecione uma categoria</MenuItem>
                    ) : (
                      <MenuItem value="" disabled>
                        {noCategoriesForTypeMessage}
                      </MenuItem>
                    )}
                    {filteredCategoriesByType.map((category) => (
                      <MenuItem key={category.id} value={String(category.id)}>
                        {category.nome}
                      </MenuItem>
                    ))}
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

        <Grid item xs={12} lg={8}>
          <Card sx={{ borderRadius: 3 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Lista de lancamentos
              </Typography>
              {loadingList ? (
                <Typography color="text.secondary" sx={{ mb: 1 }}>
                  Carregando lancamentos...
                </Typography>
              ) : null}

              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Data</TableCell>
                    <TableCell>Descricao</TableCell>
                    <TableCell>Categoria</TableCell>
                    <TableCell>Tipo</TableCell>
                    <TableCell align="right">Valor</TableCell>
                    <TableCell align="right">Acoes</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {transactions.map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell>{formatDate(transaction.data_lancamento)}</TableCell>
                      <TableCell>{transaction.descricao}</TableCell>
                      <TableCell>{transaction.categoria_nome}</TableCell>
                      <TableCell>{transaction.tipo}</TableCell>
                      <TableCell align="right">{formatCurrency(transaction.valor)}</TableCell>
                      <TableCell align="right">
                        <Stack direction="row" spacing={1} justifyContent="flex-end">
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => handleEdit(transaction)}
                            disabled={submittingForm || Boolean(deletingId)}
                          >
                            Editar
                          </Button>
                          <Button
                            size="small"
                            variant="outlined"
                            color="error"
                            disabled={Boolean(deletingId) || submittingForm}
                            onClick={() => handleDelete(transaction.id)}
                          >
                            {deletingId === transaction.id ? "Excluindo..." : "Excluir"}
                          </Button>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
                  {transactions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center">
                        Nenhum lancamento encontrado.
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
