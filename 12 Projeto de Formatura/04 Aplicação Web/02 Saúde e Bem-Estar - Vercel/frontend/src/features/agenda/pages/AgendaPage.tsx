import { useCallback, useMemo, type ChangeEvent } from "react";
import AddRoundedIcon from "@/shared/ui/icons/AddRounded";
import DeleteOutlineRoundedIcon from "@/shared/ui/icons/DeleteOutlineRounded";
import { FormControl, InputLabel, MenuItem, Select, Typography } from "@/shared/ui/mui";
import type { SelectChangeEvent } from "@/shared/ui/mui/Select";
import {
  AppInput,
  AppButton,
  ConfirmDialog,
  EntityListCard,
  PageShell,
  SelectableMobileRowCard,
} from "@/shared/components";
import type { GridColDef } from "@/shared/ui/mui/x-data-grid";
import { EntityFormDialog } from "@/shared/ui/dashboard/EntityFormDialog";
import { createDefaultMobileActions, renderActionsCell } from "@/shared/ui/dashboard/entityCrudUi";
import { useAgendaPageController } from "@/features/agenda/hooks/useAgendaPageController";
import type { AgendaModel } from "@/types/models";
import { formatDate } from "@/shared/utils/date";

const FORM_FIELDS = [
  {
    key: "title",
    id: "agenda_title",
    label: "Título",
    type: "text",
    required: true,
    minLength: 3,
  },
  {
    key: "description",
    id: "agenda_desc",
    label: "Descrição",
    type: "textarea",
  },
  {
    key: "date",
    id: "agenda_date",
    label: "Data",
    type: "date",
    required: true,
  },
  {
    key: "time",
    id: "agenda_time",
    label: "Hora",
    type: "time",
    required: true,
    inputLabelProps: { shrink: true },
  },
];

export function AgendaPage() {
  const controller = useAgendaPageController();
  const selectedCount = controller.selectedIds.length;
  const { filteredItems, search, setSearch, sortBy, setSortBy } = controller;

  const columns = useMemo<GridColDef<AgendaModel>[]>(
    () => [
      { field: "title", headerName: "Título", flex: 1.3, minWidth: 180 },
      { field: "description", headerName: "Descrição", flex: 1.5, minWidth: 220 },
      {
        field: "date",
        headerName: "Data",
        flex: 0.8,
        minWidth: 120,
        renderCell: ({ row }) => (row.date ? formatDate(row.date) : "-"),
      },
      {
        field: "time",
        headerName: "Hora",
        flex: 0.6,
        minWidth: 100,
        renderCell: ({ row }) => row.time || "-",
      },
      {
        field: "actions",
        headerName: "Ações",
        sortable: false,
        filterable: false,
        minWidth: 220,
        flex: 1,
        renderCell: ({ row }) =>
          renderActionsCell(row, controller.openEditModal, controller.onDeleteSingle, controller.refreshing),
      },
    ],
    [controller.openEditModal, controller.onDeleteSingle, controller.refreshing]
  );

  const filterBarProps = useMemo(() => ({ layout: "inline" as const }), []);
  const handleSearchChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => setSearch(event.target.value),
    [setSearch]
  );
  const handleSortChange = useCallback(
    (event: SelectChangeEvent<string>) => setSortBy(event.target.value),
    [setSortBy]
  );
  const closeModal = useCallback(() => controller.setModalOpen(false), [controller]);

  const renderMobileBulkActions = useCallback(
    () => (
      <AppButton
        type="button"
        size="small"
        action="destructive"
        startIcon={<DeleteOutlineRoundedIcon />}
        onClick={controller.openBulkDelete}
        disabled={controller.refreshing}
      >
        Remover
      </AppButton>
    ),
    [controller.openBulkDelete, controller.refreshing]
  );

  const renderMobileCard = useCallback(
    ({ row, selected, toggleSelect }: { row: AgendaModel; selected: boolean; toggleSelect: (checked: boolean) => void }) => (
      <SelectableMobileRowCard
        selected={selected}
        onToggleSelected={toggleSelect}
        selectionLabel={selected ? `Desmarcar evento ${row.title}` : `Selecionar evento ${row.title}`}
        title={row.title}
        subtitle={`${row.description ? `${row.description} - ` : ""}${row.date ? formatDate(row.date) : ""} ${row.time || ""}`.trim()}
        disabled={controller.refreshing}
        actions={createDefaultMobileActions({
          row,
          refreshing: controller.refreshing,
          onOpenEdit: controller.openEditModal,
          onDeleteSingle: controller.onDeleteSingle,
        })}
      />
    ),
    [controller.onDeleteSingle, controller.openEditModal, controller.refreshing]
  );

  const filterControls = useMemo(
    () => [
      <AppInput
        key="agendaSearch"
        id="agendaSearch"
        label="Buscar"
        type="search"
        placeholder="Título ou descrição"
        value={search}
        onChange={handleSearchChange}
      />,
      <FormControl key="agendaSort">
        <InputLabel id="agendaSortLabel">Ordenar por</InputLabel>
        <Select
          id="agendaSort"
          labelId="agendaSortLabel"
          label="Ordenar por"
          value={sortBy}
          onChange={handleSortChange}
        >
          <MenuItem value="closest">Mais próximos</MenuItem>
          <MenuItem value="farthest">Mais distantes</MenuItem>
          <MenuItem value="title">Título (A-Z)</MenuItem>
        </Select>
      </FormControl>,
      <Typography key="agenda_meta" variant="body2" color="text.secondary" className="dashboard-inline-meta">
        {filteredItems.length === 1 ? "1 resultado" : `${filteredItems.length} resultados`} · {selectedCount === 1 ? "1 selecionado" : `${selectedCount} selecionados`}
      </Typography>,
    ],
    [filteredItems.length, handleSearchChange, handleSortChange, search, sortBy, selectedCount]
  );

  const cardActions = useMemo(
    () => [
      <AppButton
        key="agenda_add"
        type="button"
        id="addAgenda"
        action="primary"
        startIcon={<AddRoundedIcon />}
        onClick={controller.openCreateModal}
        disabled={controller.refreshing}
      >
        Novo evento
      </AppButton>,
      <AppButton
        key="agenda_delete"
        type="button"
        id="bulkDeleteAgenda"
        action="destructive"
        startIcon={<DeleteOutlineRoundedIcon />}
        disabled={!selectedCount || controller.refreshing}
        onClick={controller.openBulkDelete}
      >
        Remover selecionados
      </AppButton>,
    ],
    [controller.openBulkDelete, controller.openCreateModal, controller.refreshing, selectedCount]
  );

  const tableConfig = useMemo(
    () => ({
      id: "agendaList",
      rows: controller.filteredItems,
      columns,
      loading: controller.loading,
      processing: controller.refreshing,
      error: controller.error,
      selectedIds: controller.selectedIds,
      onSelectedIdsChange: controller.setSelectedIds,
      preferenceKey: "agenda",
      loadingMessage: "Carregando agenda...",
      emptyMessage: "Nenhum evento encontrado.",
      mobileSelectionLabel: `${selectedCount} ${selectedCount === 1 ? "evento selecionado" : "eventos selecionados"}`,
      renderMobileBulkActions,
      renderMobileCard,
    }),
    [
      columns,
      controller.error,
      controller.filteredItems,
      controller.loading,
      controller.refreshing,
      controller.selectedIds,
      controller.setSelectedIds,
      renderMobileBulkActions,
      renderMobileCard,
      selectedCount,
    ]
  );

  return (
    <PageShell id="view-agenda" ariaLabel="Agenda" layout="dashboard-page">
      <EntityListCard
        title="Minha agenda"
        subtitle="Organize compromissos e mantenha seus próximos eventos sempre visíveis."
        error={controller.error}
        actions={cardActions}
        filters={filterControls}
        filterBarProps={filterBarProps}
        table={tableConfig}
      />

      <EntityFormDialog
        overlayVariant="soft"
        closeOnOverlayClick
        open={controller.modalOpen}
        editingId={controller.editingId}
        form={controller.form}
        refreshing={controller.refreshing}
        onClose={closeModal}
        onSubmit={controller.onSubmit}
        onChangeField={controller.onChangeField}
        titleEdit="Editar evento"
        titleCreate="Novo evento"
        helperText="Preencha título, data e hora para salvar o evento."
        formId="agendaForm"
        submitButtonId="saveAgenda"
        fields={[...FORM_FIELDS]}
      />

      <ConfirmDialog
        overlayVariant="soft"
        closeOnOverlayClick
        open={controller.confirmDialog.open}
        onClose={controller.closeConfirmDialog}
        onConfirm={controller.onConfirmDelete}
        title={controller.confirmDialog.title}
        description={controller.confirmDialog.description}
        confirmText={controller.confirmDialog.confirmText}
        busy={controller.confirmDialog.busy}
        disableConfirm={controller.confirmDialog.disableConfirm}
      />
    </PageShell>
  );
}

