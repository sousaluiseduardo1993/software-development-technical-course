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
import {
  createDefaultMobileActions, renderActionsCell, } from "@/shared/ui/dashboard/entityCrudUi";
import { useWorkoutsPageController } from "@/features/workouts/hooks/useWorkoutsPageController";
import type { WorkoutModel } from "@/types/models";
import { formatDateTime } from "@/shared/utils/date";
const FORM_FIELDS = [
  {
    key: "type",
    id: "workout_type",
    label: "Tipo",
    type: "text",
    required: true,
    minLength: 3,
  },
  {
    key: "muscleGroup",
    id: "workout_group",
    label: "Grupo muscular",
    type: "text",
    required: true,
    minLength: 3,
  },
  {
    key: "durationMin",
    id: "workout_duration",
    label: "Duração (min)",
    type: "number",
    min: 0,
  },
  {
    key: "dateTime",
    id: "workout_date",
    label: "Data e hora",
    type: "datetime",
  },
  {
    key: "notes",
    id: "workout_note",
    label: "Observação",
    type: "textarea",
  },
];

export function WorkoutsPage() {
  const controller = useWorkoutsPageController();
  const selectedCount = controller.selectedIds.length;
  const { filteredItems, search, setSearch, sortBy, setSortBy } = controller;

  const columns = useMemo<GridColDef<WorkoutModel>[]>(
    () => [
      { field: "type", headerName: "Tipo", flex: 1.2, minWidth: 150 },
      { field: "muscleGroup", headerName: "Grupo muscular", flex: 1.1, minWidth: 170 },
      {
        field: "durationMin",
        headerName: "Duração (min)",
        type: "number",
        flex: 0.8,
        minWidth: 130,
      },
      {
        field: "dateTime",
        headerName: "Data e hora",
        flex: 1,
        minWidth: 170,
        renderCell: ({ row }) => (row.dateTime ? formatDateTime(row.dateTime) : "-"),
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
    ({ row, selected, toggleSelect }: { row: WorkoutModel; selected: boolean; toggleSelect: (checked: boolean) => void }) => (
      <SelectableMobileRowCard
        selected={selected}
        onToggleSelected={toggleSelect}
        selectionLabel={selected ? `Desmarcar treino ${row.type}` : `Selecionar treino ${row.type}`}
        title={row.type}
        subtitle={`${row.muscleGroup} - ${row.durationMin} min${row.dateTime ? ` - ${formatDateTime(row.dateTime)}` : ""}`}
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
        key="workoutSearch"
        id="workoutSearch"
        label="Buscar"
        type="search"
        placeholder="Tipo ou grupo muscular"
        value={search}
        onChange={handleSearchChange}
      />,
      <FormControl key="workoutSort">
        <InputLabel id="workoutSortLabel">Ordenar por</InputLabel>
        <Select
          id="workoutSort"
          labelId="workoutSortLabel"
          label="Ordenar por"
          value={sortBy}
          onChange={handleSortChange}
        >
          <MenuItem value="recent">Mais recentes</MenuItem>
          <MenuItem value="oldest">Mais antigos</MenuItem>
          <MenuItem value="title">Tipo (A-Z)</MenuItem>
          <MenuItem value="duration-desc">Duração (maior)</MenuItem>
          <MenuItem value="duration-asc">Duração (menor)</MenuItem>
        </Select>
      </FormControl>,
      <Typography key="workouts_meta" variant="body2" color="text.secondary" className="dashboard-inline-meta">
        {filteredItems.length === 1 ? "1 resultado" : `${filteredItems.length} resultados`} · {selectedCount === 1 ? "1 selecionado" : `${selectedCount} selecionados`}
      </Typography>,
    ],
    [filteredItems.length, handleSearchChange, handleSortChange, search, sortBy, selectedCount]
  );

  const cardActions = useMemo(
    () => [
      <AppButton
        key="workouts_add"
        type="button"
        id="addWorkout"
        action="primary"
        startIcon={<AddRoundedIcon />}
        onClick={controller.openCreateModal}
        disabled={controller.refreshing}
      >
        Novo treino
      </AppButton>,
      <AppButton
        key="workouts_delete"
        type="button"
        id="bulkDeleteWorkouts"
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
      id: "workoutList",
      rows: controller.filteredItems,
      columns,
      loading: controller.loading,
      processing: controller.refreshing,
      error: controller.error,
      selectedIds: controller.selectedIds,
      onSelectedIdsChange: controller.setSelectedIds,
      preferenceKey: "workouts",
      loadingMessage: "Carregando treinos...",
      emptyMessage: "Nenhum treino encontrado.",
      mobileSelectionLabel: `${selectedCount} ${selectedCount === 1 ? "treino selecionado" : "treinos selecionados"}`,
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
    <PageShell id="view-workouts" ariaLabel="Treinos" layout="dashboard-page">
      <EntityListCard
        title="Treinos"
        subtitle="Planeje suas sessões, acompanhe duração e mantenha seu histórico organizado."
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
        titleEdit="Editar treino"
        titleCreate="Novo treino"
        helperText="Preencha os dados para registrar o treino."
        formId="workoutForm"
        submitButtonId="saveWorkout"
        fields={FORM_FIELDS}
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

