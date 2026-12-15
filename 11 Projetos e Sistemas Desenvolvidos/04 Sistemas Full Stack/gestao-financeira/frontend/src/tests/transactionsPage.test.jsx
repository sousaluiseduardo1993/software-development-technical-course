import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, test, vi } from "vitest";
import TransactionsPage from "../pages/TransactionsPage";
import { getCategories } from "../services/categoryService";
import { createTransaction, deleteTransaction, getTransactions, updateTransaction } from "../services/transactionService";

vi.mock("../services/categoryService", () => ({
  getCategories: vi.fn()
}));

vi.mock("../services/transactionService", () => ({
  createTransaction: vi.fn(),
  deleteTransaction: vi.fn(),
  getTransactions: vi.fn(),
  updateTransaction: vi.fn()
}));

function getSectionByHeading(headingText) {
  const heading = screen.getByRole("heading", { name: headingText });
  const section = heading.closest(".MuiCardContent-root");

  if (!section) {
    throw new Error(`Nao foi possivel localizar a secao: ${headingText}`);
  }

  return within(section);
}

async function selectOption(user, selectElement, optionText) {
  await user.click(selectElement);
  await user.click(await screen.findByRole("option", { name: optionText }));
}

describe("TransactionsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getTransactions.mockResolvedValue({ items: [] });
    createTransaction.mockResolvedValue({ id: 100 });
    updateTransaction.mockResolvedValue({ id: 100 });
    deleteTransaction.mockResolvedValue(undefined);
  });

  test("seleciona categoria no novo lancamento e envia categoria_id numerico", async () => {
    const user = userEvent.setup();

    getCategories.mockResolvedValue([
      { id: 1, nome: "Salario", tipo: "receita" },
      { id: 2, nome: "Mercado", tipo: "despesa" }
    ]);

    render(<TransactionsPage />);

    const formSection = getSectionByHeading("Novo lancamento");
    await waitFor(() => expect(getCategories).toHaveBeenCalledTimes(1));

    const categorySelect = formSection.getByRole("combobox", { name: "Categoria" });
    await selectOption(user, categorySelect, "Mercado");
    expect(categorySelect).toHaveTextContent("Mercado");

    await user.type(formSection.getByLabelText("Descricao"), "Compra da semana");
    await user.type(formSection.getByLabelText("Valor"), "120.5");
    fireEvent.change(formSection.getByLabelText("Data do lancamento"), {
      target: { value: "2026-03-20" }
    });
    await user.click(formSection.getByRole("button", { name: "Criar" }));

    await waitFor(() => expect(createTransaction).toHaveBeenCalledTimes(1));

    const payload = createTransaction.mock.calls[0][0];
    expect(payload.categoria_id).toBe(2);
    expect(typeof payload.categoria_id).toBe("number");
  });

  test("filtra categorias do formulario conforme o tipo selecionado", async () => {
    const user = userEvent.setup();

    getCategories.mockResolvedValue([
      { id: 1, nome: "Salario", tipo: "receita" },
      { id: 2, nome: "Mercado", tipo: "despesa" }
    ]);

    render(<TransactionsPage />);

    const formSection = getSectionByHeading("Novo lancamento");
    await waitFor(() => expect(getCategories).toHaveBeenCalledTimes(1));

    const typeSelect = formSection.getByRole("combobox", { name: "Tipo" });
    const categorySelect = formSection.getByRole("combobox", { name: "Categoria" });

    await user.click(categorySelect);
    expect(await screen.findByRole("option", { name: "Mercado" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "Salario" })).not.toBeInTheDocument();
    await user.keyboard("{Escape}");

    await selectOption(user, typeSelect, "Receita");
    await user.click(categorySelect);
    expect(await screen.findByRole("option", { name: "Salario" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "Mercado" })).not.toBeInTheDocument();
  });

  test("exibe estado vazio quando nao ha categorias para o tipo atual", async () => {
    const user = userEvent.setup();

    getCategories.mockResolvedValue([{ id: 2, nome: "Mercado", tipo: "despesa" }]);

    render(<TransactionsPage />);

    const formSection = getSectionByHeading("Novo lancamento");
    await waitFor(() => expect(getCategories).toHaveBeenCalledTimes(1));

    const typeSelect = formSection.getByRole("combobox", { name: "Tipo" });
    await selectOption(user, typeSelect, "Receita");

    const categorySelect = formSection.getByRole("combobox", { name: "Categoria" });
    expect(categorySelect).toHaveAttribute("aria-disabled", "true");
    expect(formSection.getByText("Nenhuma categoria de receita cadastrada.")).toBeInTheDocument();
  });

  test("permite selecionar categoria nos filtros e envia categoriaId como string", async () => {
    const user = userEvent.setup();

    getCategories.mockResolvedValue([
      { id: 1, nome: "Salario", tipo: "receita" },
      { id: 2, nome: "Mercado", tipo: "despesa" }
    ]);

    render(<TransactionsPage />);

    const filtersSection = getSectionByHeading("Filtros");
    await waitFor(() => expect(getCategories).toHaveBeenCalledTimes(1));

    const categoryFilterSelect = filtersSection.getByRole("combobox", { name: "Categoria" });
    await selectOption(user, categoryFilterSelect, "Salario (receita)");
    expect(categoryFilterSelect).toHaveTextContent("Salario (receita)");

    await user.click(filtersSection.getByRole("button", { name: "Aplicar filtros" }));

    await waitFor(() => expect(getTransactions.mock.calls.length).toBeGreaterThan(1));

    const params = getTransactions.mock.calls.at(-1)[0];
    expect(params.categoriaId).toBe("1");
    expect(typeof params.categoriaId).toBe("string");
  });
});
