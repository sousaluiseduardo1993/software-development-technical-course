import type { FormEvent, ReactElement } from "react";
import { Button, Checkbox, TextField } from "@mui/material";
import type { GridColDef } from "@mui/x-data-grid";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  ActionBar,
  ConfirmDialog,
  DataCard,
  EmptyState,
  EntityListCard,
  ErrorState,
  FilterBar,
  FormDialog,
  FormLayout,
  LoadingState,
  PageContainer,
  PageLayout,
  MobileActions,
  PageShell,
  ResponsiveTable,
  SectionHeader,
} from "@/shared/ui/system";

type MobileRow = { id: number; name: string };
type RenderMobileCardProps = {
  row: MobileRow;
  selected: boolean;
  toggleSelect: (checked: boolean) => void;
};

type MobileTableConfig = {
  id: string;
  rows: MobileRow[];
  columns: GridColDef<MobileRow>[];
  selectedIds: number[];
  onSelectedIdsChange: (value: number[]) => void;
  renderMobileCard: (props: RenderMobileCardProps) => ReactElement;
  renderMobileBulkActions: () => ReactElement;
  loading?: boolean;
  loadingMessage?: string;
  error?: string;
  initialPageSize?: number;
};

function buildMobileTable(props: Partial<MobileTableConfig> = {}): MobileTableConfig {
  const defaults = {
    id: "table-under-test",
    rows: [{ id: 1, name: "Linha 1" }],
    columns: [],
    selectedIds: [],
    onSelectedIdsChange: vi.fn(),
    renderMobileCard: ({ row, selected, toggleSelect }: RenderMobileCardProps) => (
      <div>
        <span>{row.name}</span>
        <Checkbox
          checked={selected}
          inputProps={{ "aria-label": `selecionar-${row.id}` }}
          onChange={(event) => toggleSelect(event.target.checked)}
        />
      </div>
    ),
    renderMobileBulkActions: () => <Button type="button">Acao em lote</Button>,
  };

  return { ...defaults, ...props };
}

describe("ui/system component layer", () => {
  it("mantem contratos semanticos opcionais e slotProps nos wrappers", () => {
    render(
      <div>
        <ActionBar
          density="compact"
          intent="default"
          slotProps={{ root: { "data-testid": "action-bar-slot" } }}
        >
          <Button type="button">Acao</Button>
        </ActionBar>
        <DataCard
          title="Card semantico"
          slotProps={{ content: { "data-testid": "data-card-content-slot" } }}
        >
          Conteudo
        </DataCard>
      </div>
    );

    expect(screen.getByTestId("action-bar-slot")).toHaveClass("app-density-compact");
    expect(screen.getByTestId("data-card-content-slot")).toBeInTheDocument();
  });

  it("renderiza PageShell e SectionHeader com estrutura base", () => {
    render(
      <PageShell id="shell-id" ariaLabel="Area principal">
        <SectionHeader
          title="Titulo da secao"
          subtitle="Subtitulo da secao"
          actions={<Button type="button">Nova acao</Button>}
        />
      </PageShell>
    );

    expect(screen.getByLabelText("Area principal")).toBeInTheDocument();
    expect(screen.getByText("Titulo da secao")).toBeInTheDocument();
    expect(screen.getByText("Subtitulo da secao")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Nova acao" })).toBeInTheDocument();
  });

  it("renderiza PageLayout e PageContainer com contratos semanticos", () => {
    render(
      <PageLayout ariaLabel="Layout principal de teste" layout="dashboard-page" density="compact">
        <PageContainer layout="dashboard-page" density="compact">
          <SectionHeader layout="dashboard-page" density="compact" title="Titulo no container" />
        </PageContainer>
      </PageLayout>
    );

    const layout = screen.getByLabelText("Layout principal de teste");
    expect(layout).toBeInTheDocument();
    expect(layout).toHaveAttribute("data-app-layout", "dashboard-page");

    const container = layout.querySelector(".app-page-container");
    expect(container).toHaveClass("app-density-compact");
    expect(container).toHaveAttribute("data-app-layout", "dashboard-page");

    const header = layout.querySelector(".app-section-header");
    expect(header).toHaveAttribute("data-app-layout", "dashboard-page");
    expect(screen.getByText("Titulo no container")).toBeInTheDocument();
  });

  it("renderiza DataCard com erro e toolbar", () => {
    render(
      <DataCard
        title="Cartao"
        error="Falha no processamento"
        toolbar={<FilterBar>barra de filtros</FilterBar>}
      >
        <ActionBar>acoes</ActionBar>
      </DataCard>
    );

    expect(screen.getByText("Cartao")).toBeInTheDocument();
    expect(screen.getByText("Falha no processamento")).toBeInTheDocument();
    expect(screen.getByText("barra de filtros")).toBeInTheDocument();
    expect(screen.getByText("acoes")).toBeInTheDocument();
  });

  it("EntityListCard aplica preset de ActionBar para acoes em lista", () => {
    render(
      <EntityListCard
        title="Lista de teste"
        actions={[
          <Button key="add" type="button">Adicionar</Button>,
          <Button key="remove" type="button">Remover selecionados</Button>,
        ]}
      >
        Conteudo
      </EntityListCard>
    );

    const addButton = screen.getByRole("button", { name: "Adicionar" });
    const actionBar = addButton.closest(".app-action-bar");

    expect(actionBar).toBeInTheDocument();
    expect(actionBar).toHaveClass("dashboard-entity-card-actions");
    expect(actionBar).toHaveClass("app-toolbar-inline");
  });

  it("EntityListCard permite override do ActionBar sem perder a classe semantica", () => {
    render(
      <EntityListCard
        title="Lista com override"
        actionBarProps={{ className: "custom-actions", layout: "default" }}
        actions={[
          <Button key="add" type="button">Adicionar</Button>,
          <Button key="remove" type="button">Remover selecionados</Button>,
        ]}
      >
        Conteudo
      </EntityListCard>
    );

    const addButton = screen.getByRole("button", { name: "Adicionar" });
    const actionBar = addButton.closest(".app-action-bar");

    expect(actionBar).toBeInTheDocument();
    expect(actionBar).toHaveClass("dashboard-entity-card-actions");
    expect(actionBar).toHaveClass("custom-actions");
    expect(actionBar).not.toHaveClass("app-toolbar-inline");
  });

  it("renderiza EmptyState, ErrorState e LoadingState", () => {
    render(
      <div>
        <EmptyState title="Sem dados" description="Ajuste os filtros." />
        <ErrorState title="Falha geral" description="Tente novamente." />
        <LoadingState label="Carregando bloco..." variant="skeleton" />
      </div>
    );

    expect(screen.getByText("Sem dados")).toBeInTheDocument();
    expect(screen.getByText("Falha geral")).toBeInTheDocument();
    expect(screen.getByText("Carregando bloco...")).toBeInTheDocument();
  });

  it("submete FormLayout e mostra mensagens de erro/sucesso", async () => {
    const user = userEvent.setup();
    const handleSubmit = vi.fn((event) => event.preventDefault());

    render(
      <FormLayout
        onSubmit={handleSubmit}
        error="Erro de validacao"
        success="Operacao concluida"
        actions={
          <Button type="submit" variant="contained">
            Salvar
          </Button>
        }
      >
        <TextField label="Nome" />
      </FormLayout>
    );

    await user.click(screen.getByRole("button", { name: "Salvar" }));

    expect(handleSubmit).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Erro de validacao")).toBeInTheDocument();
    expect(screen.getByText("Operacao concluida")).toBeInTheDocument();
  });

  it("FormLayout respeita busy e bloqueia campos durante processamento", () => {
    render(
      <FormLayout
        busy
        actions={({ busy }: { busy: boolean }) => (
          <Button type="submit">{busy ? "Aguarde" : "Salvar"}</Button>
        )}
      >
        <TextField label="Campo bloqueado" defaultValue="valor" />
      </FormLayout>
    );

    expect(screen.getByLabelText("Campo bloqueado")).toBeDisabled();
    expect(screen.getByRole("button", { name: "Aguarde" })).toBeInTheDocument();
  });

  it("executa acoes de ConfirmDialog", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const onConfirm = vi.fn();

    render(
      <ConfirmDialog
        open
        onClose={onClose}
        onConfirm={onConfirm}
        title="Confirme a operacao"
        description="Acao irreversivel."
      />
    );

    await user.click(screen.getByRole("button", { name: "Cancelar" }));
    await user.click(screen.getByRole("button", { name: "Confirmar" }));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("FormDialog bloqueia acoes quando busy estiver ativo", () => {
    render(
      <FormDialog
        open
        title="Dialogo"
        busy
        formId="busy-form"
        onSubmit={(event: FormEvent<HTMLFormElement>) => event.preventDefault()}
      >
        <TextField label="Campo em processamento" />
      </FormDialog>
    );

    expect(screen.getByRole("button", { name: "Cancelar" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Salvar" })).toBeDisabled();
  });

  it("renderiza MobileActions e limpa selecao", async () => {
    const user = userEvent.setup();
    const onClear = vi.fn();

    render(
      <MobileActions
        selectedCount={2}
        label="2 selecionados"
        actions={<Button type="button">Excluir</Button>}
        onClear={onClear}
      />
    );

    expect(screen.getByText("2 selecionados")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Excluir" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Limpar sele/i }));
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it("ResponsiveTable mobile seleciona linha e limpa selecao", async () => {
    const user = userEvent.setup();
    const onSelectedIdsChange = vi.fn();
    const config = buildMobileTable({ onSelectedIdsChange });

    const { rerender } = render(<ResponsiveTable {...config} />);

    expect(screen.getByText("Linha 1")).toBeInTheDocument();
    await user.click(screen.getByLabelText("selecionar-1"));
    expect(onSelectedIdsChange).toHaveBeenCalledWith([1]);

    rerender(<ResponsiveTable {...buildMobileTable({ ...config, selectedIds: [1] })} />);

    expect(screen.getByText("1 selecionado(s)")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Limpar sele/i }));
    expect(onSelectedIdsChange).toHaveBeenCalledWith([]);
  });

  it("ResponsiveTable mobile carrega listas grandes em lotes", async () => {
    const user = userEvent.setup();
    const rows = Array.from({ length: 5 }, (_, index) => ({
      id: index + 1,
      name: `Linha ${index + 1}`,
    }));

    render(<ResponsiveTable {...buildMobileTable({ rows, initialPageSize: 2 })} />);

    expect(screen.getByText("Linha 1")).toBeInTheDocument();
    expect(screen.getByText("Linha 2")).toBeInTheDocument();
    expect(screen.queryByText("Linha 3")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Carregar mais registros/ }));

    expect(screen.getByText("Linha 3")).toBeInTheDocument();
    expect(screen.getByText("Linha 4")).toBeInTheDocument();
    expect(screen.queryByText("Linha 5")).not.toBeInTheDocument();
  });

  it("ResponsiveTable mobile cobre loading, erro e vazio", () => {
    const { rerender } = render(
      <ResponsiveTable
        {...buildMobileTable({
          rows: [],
          loading: true,
          loadingMessage: "Carregando tabela...",
        })}
      />
    );
    expect(screen.getByText("Carregando tabela...")).toBeInTheDocument();

    rerender(
      <ResponsiveTable
        {...buildMobileTable({
          rows: [],
          error: "Falha ao consultar dados",
        })}
      />
    );
    expect(screen.getByText("Falha ao carregar dados")).toBeInTheDocument();
    expect(screen.getByText("Falha ao consultar dados")).toBeInTheDocument();

    rerender(<ResponsiveTable {...buildMobileTable({ rows: [] })} />);
    expect(screen.getByText("Lista vazia")).toBeInTheDocument();
  });

  it("bloqueia escape visual em slotProps e props diretas de wrapper", () => {
    render(
      <ActionBar
        style={{ color: "rgb(255, 0, 0)" }}
        slotProps={{
          root: {
            "data-testid": "action-bar-hardening",
            className: "nao-permitido",
            style: { color: "rgb(255, 0, 0)" },
          },
        }}
      >
        Conteudo
      </ActionBar>
    );

    const wrapper = screen.getByTestId("action-bar-hardening");
    expect(wrapper).not.toHaveClass("nao-permitido");
    expect(wrapper).not.toHaveStyle({ color: "rgb(255, 0, 0)" });
  });
});
