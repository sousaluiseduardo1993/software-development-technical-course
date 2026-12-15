import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  ActionBar,
  AppAlert,
  AppBox,
  AppButton,
  AppCard,
  AppContainer,
  AppDialog,
  EmptyState,
  ErrorState,
  FilterBar,
  FormDialog,
  FormLayout,
  AppInput,
  LoadingState,
  PageShell,
  SectionHeader,
  ConfirmDialog,
  AppSnackbar,
  AppStack,
} from "@/shared/components";

describe("shared/components contracts", () => {
  it("renders AppButton with semantic action contract", () => {
    render(<AppButton action="secondary">Salvar</AppButton>);
    expect(screen.getByRole("button", { name: "Salvar" })).toHaveAttribute("data-app-action", "secondary");
  });

  it("renders AppInput with semantic state marker", () => {
    render(<AppInput label="Nome" state="success" value="Luis" onChange={() => undefined} />);
    const input = screen.getByLabelText("Nome");
    expect(input).toBeInTheDocument();
    expect(input.closest("[data-app-input-state='success']")).toBeInTheDocument();
  });

  it("renders AppCard in DataCard mode when semantic props are provided", () => {
    render(<AppCard title="Card semantico">Conteudo</AppCard>);
    expect(screen.getByText("Card semantico")).toBeInTheDocument();
    expect(screen.getByText("Conteudo")).toBeInTheDocument();
  });

  it("renders AppDialog using dialog contract", () => {
    render(
      <AppDialog open title="Dialogo de teste">
        Conteudo
      </AppDialog>
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Dialogo de teste")).toBeInTheDocument();
  });

  it("renders AppContainer/AppStack/AppBox layout wrappers", () => {
    render(
      <AppContainer>
        <AppStack spacing={1}>
          <AppBox>Bloco</AppBox>
        </AppStack>
      </AppContainer>
    );

    expect(screen.getByText("Bloco")).toBeInTheDocument();
  });

  it("renders AppAlert and AppSnackbar feedback wrappers", () => {
    render(
      <>
        <AppAlert state="warning">Atencao</AppAlert>
        <AppSnackbar open message="Operacao concluida" />
      </>
    );

    expect(screen.getByText("Atencao")).toBeInTheDocument();
    expect(screen.getByText("Operacao concluida")).toBeInTheDocument();
  });

  it("renders consolidated global states from shared/components", () => {
    render(
      <>
        <LoadingState label="Carregando global..." />
        <ErrorState title="Falha global" description="Erro de camada global." />
        <EmptyState title="Sem dados globais" description="Sem registros para mostrar." />
        <ErrorState title="Tudo certo" description="Fluxo concluído." intent="success" severity="success" />
        <LoadingState label="Carregando..." variant="skeleton" />
        <ErrorState title="Falha" description="Erro inesperado." />
        <EmptyState title="Sem resultados" description="Tente outro filtro." />
      </>
    );

    expect(screen.getByText("Carregando global...")).toBeInTheDocument();
    expect(screen.getByText("Falha global")).toBeInTheDocument();
    expect(screen.getByText("Sem dados globais")).toBeInTheDocument();
    expect(screen.getByText("Tudo certo")).toBeInTheDocument();
    expect(screen.getByText("Carregando...")).toBeInTheDocument();
    expect(screen.getByText("Falha")).toBeInTheDocument();
    expect(screen.getByText("Sem resultados")).toBeInTheDocument();
  });

  it("renders structural wrappers from official shared/components facade", () => {
    render(
      <PageShell ariaLabel="Pagina de teste">
        <SectionHeader title="Cabecalho" subtitle="Subtitulo" />
        <FilterBar>Filtros</FilterBar>
        <ActionBar>
          <AppButton action="primary">Acao</AppButton>
        </ActionBar>
        <FormLayout actions={<AppButton type="submit">Salvar</AppButton>}>
          <AppInput label="Campo" value="ok" onChange={() => undefined} />
        </FormLayout>
      </PageShell>
    );

    expect(screen.getByLabelText("Pagina de teste")).toBeInTheDocument();
    expect(screen.getByText("Cabecalho")).toBeInTheDocument();
    expect(screen.getByText("Filtros")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Acao" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Salvar" })).toBeInTheDocument();
  });

  it("renders dialog wrappers through the official facade", () => {
    render(
      <>
        <FormDialog open title="Dialogo base">
          Conteudo
        </FormDialog>
        <ConfirmDialog open title="Confirmar acao" />
      </>
    );

    expect(screen.getByText("Dialogo base")).toBeInTheDocument();
    expect(screen.getByText("Confirmar acao")).toBeInTheDocument();
  });
});


