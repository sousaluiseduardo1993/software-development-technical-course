import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Grid,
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
import { getSummary } from "../services/summaryService";
import { getTransactions } from "../services/transactionService";
import { getApiErrorMessage } from "../services/api";
import { formatCurrency, formatDate, getCurrentMonthRange } from "../utils/formatters";

function SummaryCard({ title, value, color }) {
  return (
    <Card sx={{ borderRadius: 3, borderTop: `4px solid ${color}` }}>
      <CardContent>
        <Typography color="text.secondary">{title}</Typography>
        <Typography variant="h4" sx={{ mt: 1, fontWeight: 700 }}>
          {value}
        </Typography>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const [filters, setFilters] = useState(getCurrentMonthRange());
  const [summary, setSummary] = useState(null);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadDashboard(filters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleFilterChange(event) {
    const { name, value } = event.target;
    setFilters((previous) => ({ ...previous, [name]: value }));
  }

  async function loadDashboard(activeFilters) {
    try {
      setLoading(true);
      setError("");

      const [summaryResponse, transactionsResponse] = await Promise.all([
        getSummary(activeFilters),
        getTransactions({ ...activeFilters, limit: 5 })
      ]);

      setSummary(summaryResponse);
      setRecentTransactions(transactionsResponse.items || []);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  function handleFilterSubmit(event) {
    event.preventDefault();
    loadDashboard(filters);
  }

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          Dashboard Financeiro
        </Typography>
        <Typography color="text.secondary">Resumo geral das suas receitas e despesas.</Typography>
      </Box>

      <Card sx={{ borderRadius: 3 }}>
        <CardContent>
          <Box component="form" onSubmit={handleFilterSubmit}>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField
                label="Data inicial"
                type="date"
                name="startDate"
                value={filters.startDate}
                onChange={handleFilterChange}
                InputLabelProps={{ shrink: true }}
                fullWidth
              />
              <TextField
                label="Data final"
                type="date"
                name="endDate"
                value={filters.endDate}
                onChange={handleFilterChange}
                InputLabelProps={{ shrink: true }}
                fullWidth
              />
              <Button type="submit" variant="contained">
                Filtrar
              </Button>
            </Stack>
          </Box>
        </CardContent>
      </Card>

      {error ? <Alert severity="error">{error}</Alert> : null}

      {loading ? (
        <Box display="flex" justifyContent="center" py={4}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          <Grid container spacing={2}>
            <Grid item xs={12} md={4}>
              <SummaryCard
                title="Total de receitas"
                value={formatCurrency(summary?.totals?.totalReceitas)}
                color="#0f9d58"
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <SummaryCard
                title="Total de despesas"
                value={formatCurrency(summary?.totals?.totalDespesas)}
                color="#d93025"
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <SummaryCard
                title="Saldo final"
                value={formatCurrency(summary?.totals?.saldoFinal)}
                color="#1a73e8"
              />
            </Grid>
          </Grid>

          <Card sx={{ borderRadius: 3 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Lancamentos recentes
              </Typography>

              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Data</TableCell>
                    <TableCell>Descricao</TableCell>
                    <TableCell>Categoria</TableCell>
                    <TableCell>Tipo</TableCell>
                    <TableCell align="right">Valor</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {recentTransactions.map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell>{formatDate(transaction.data_lancamento)}</TableCell>
                      <TableCell>{transaction.descricao}</TableCell>
                      <TableCell>{transaction.categoria_nome}</TableCell>
                      <TableCell>{transaction.tipo}</TableCell>
                      <TableCell align="right">{formatCurrency(transaction.valor)}</TableCell>
                    </TableRow>
                  ))}
                  {recentTransactions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} align="center">
                        Nenhum lancamento encontrado no periodo.
                      </TableCell>
                    </TableRow>
                  ) : null}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </>
      )}
    </Stack>
  );
}
