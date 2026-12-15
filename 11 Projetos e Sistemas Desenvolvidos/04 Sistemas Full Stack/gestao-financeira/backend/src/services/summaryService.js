import { getExpensesByCategory, getSummaryTotals } from "../repositories/summaryRepository.js";
import { resolveDateRange } from "../utils/dateRange.js";

function toCurrency(value) {
  return Number(Number(value || 0).toFixed(2));
}

export async function getUserSummary(usuarioId, queryParams) {
  const { startDate, endDate } = resolveDateRange({
    startDate: queryParams.startDate,
    endDate: queryParams.endDate
  });

  const totals = await getSummaryTotals({ usuarioId, startDate, endDate });
  const expensesByCategory = await getExpensesByCategory({ usuarioId, startDate, endDate });

  const totalReceitas = toCurrency(totals.total_receitas);
  const totalDespesas = toCurrency(totals.total_despesas);
  const saldoFinal = toCurrency(totalReceitas - totalDespesas);

  return {
    period: { startDate, endDate },
    totals: {
      totalReceitas,
      totalDespesas,
      saldoFinal
    },
    expensesByCategory: expensesByCategory.map((item) => ({
      id: Number(item.id),
      nome: item.nome,
      total: toCurrency(item.total)
    }))
  };
}
