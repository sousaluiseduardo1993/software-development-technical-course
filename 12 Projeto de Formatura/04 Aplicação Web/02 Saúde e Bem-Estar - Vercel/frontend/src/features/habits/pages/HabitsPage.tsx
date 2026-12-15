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
import { useHabitsPageController } from "@/features/habits/hooks/useHabitsPageController";
import type { HabitModel } from "@/types/models";

const FORM_FIELDS = [
  {
    key: "title",
    id: "habit_title",
    label: "Título",
    type: "text",
    required: true,
    minLength: 3,
  },
  {
    key: "time",
    id: "habit_time",
    label: "Horário (opcional)",
    type: "time",
    inputLabelProps: { shrink: true },
  },
  {
    key: "active",
    id: "habit_active",
    label: "Ativo",
    type: "checkbox",
  },
];

export function HabitsPage() {
  const controller = useHabitsPageController();
  const selectedCount = controller.selectedIds.length;
  const { filteredItems, search, setSearch, sortBy, setSortBy } = controller;

  const columns = useMemo<GridColDef<HabitModel>[]>(
    () => [
      { field: "title", headerName: "Título", flex: 1.4, minWidth: 200 },
      {
        field: "time",
        headerName: "Horário",
        flex: 0.9,
        minWidth: 130,
        renderCell: ({ row }) => row.time || "Sem horário",
      },
      {
        field: "active",
        headerName: "Status",
        flex: 0.8,
        minWidth: 120,
        renderCell: ({ row }) => (row.active ? "Ativo" : "Inativo"),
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
    ({ row, selected, toggleSelect }: { row: HabitModel; selected: boolean; toggleSelect: (checked: boolean) => void }) => (
      <SelectableMobileRowCard
        selected={selected}
        onToggleSelected={toggleSelect}
        selectionLabel={selected ? `Desmarcar hábito ${row.title}` : `Selecionar hábito ${row.title}`}
        title={row.title}
        subtitle={`${row.time ? `Horário ${row.time}` : "Sem horário"} - ${row.active ? "Ativo" : "Inativo"}`}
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
        key="habitSearch"
        id="habitSearch"
        label="Buscar"
        type="search"
        placeholder="Título ou horário"
        value={search}
        onChange={handleSearchChange}
      />,
      <FormControl key="habitSort">
        <InputLabel id="habitSortLabel">Ordenar por</InputLabel>
        <Select
          id="habitSort"
          labelId="habitSortLabel"
          label="Ordenar por"
          value={sortBy}
          onChange={handleSortChange}
        >
          <MenuItem value="title-asc">Título (A-Z)</MenuItem>
          <MenuItem value="title-desc">Título (Z-A)</MenuItem>
          <MenuItem value="time-asc">Horário (mais cedo)</MenuItem>
          <MenuItem value="time-desc">Horário (mais tarde)</MenuItem>
        </Select>
      </FormControl>,
      <Typography key="habits_meta" variant="body2" color="text.secondary" className="dashboard-inline-meta">
        {filteredItems.length === 1 ? "1 resultado" : `${filteredItems.length} resultados`} · {selectedCount === 1 ? "1 selecionado" : `${selectedCount} selecionados`}
      </Typography>,
    ],
    [filteredItems.length, handleSearchChange, handleSortChange, search, sortBy, selectedCount]
  );

  const cardActions = useMemo(
    () => [
      <AppButton
        key="habits_add"
        type="button"
        id="addHabit"
        action="primary"
        startIcon={<AddRoundedIcon />}
        onClick={controller.openCreateModal}
        disabled={controller.refreshing}
      >
        Adicionar
      </AppButton>,
      <AppButton
        key="habits_delete"
        type="button"
        id="bulkDeleteHabits"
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
      id: "habitList",
      rows: controller.filteredItems,
      columns,
      loading: controller.loading,
      processing: controller.refreshing,
      error: controller.error,
      selectedIds: controller.selectedIds,
      onSelectedIdsChange: controller.setSelectedIds,
      preferenceKey: "habits",
      loadingMessage: "Carregando hábitos...",
      emptyMessage: "Nenhum hábito encontrado. Ajuste os filtros ou adicione um novo hábito.",
      mobileSelectionLabel: `${selectedCount} ${selectedCount === 1 ? "hábito selecionado" : "hábitos selecionados"}`,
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
    <PageShell id="view-habits" ariaLabel="Hábitos" layout="dashboard-page">
      <EntityListCard
        title="Meus hábitos"
        subtitle="Organize sua rotina, acompanhe o status e mantenha a constância diária."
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
        titleEdit="Editar hábito"
        titleCreate="Novo hábito"
        helperText="Preencha os dados para salvar o hábito."
        formId="habitForm"
        submitButtonId="saveHabit"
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

