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
import { useMealsPageController } from "@/features/meals/hooks/useMealsPageController";
import type { MealModel } from "@/types/models";
import { formatDateTime } from "@/shared/utils/date";

const FORM_FIELDS = [
  {
    key: "title",
    id: "meal_title",
    label: "Título",
    type: "text",
    required: true,
    minLength: 3,
  },
  {
    key: "type",
    id: "meal_type",
    label: "Tipo",
    type: "select",
    required: true,
    options: [
      { value: "", label: "Selecione" },
      { value: "Cafe da manha", label: "Café da manhã" },
      { value: "Almoco", label: "Almoço" },
      { value: "Lanche", label: "Lanche" },
      { value: "Jantar", label: "Jantar" },
      { value: "Ceia", label: "Ceia" },
    ],
  },
  {
    key: "calories",
    id: "meal_cal",
    label: "Calorias (kcal)",
    type: "number",
    min: 0,
  },
  {
    key: "dateTime",
    id: "meal_date",
    label: "Data e hora",
    type: "datetime",
  },
  {
    key: "description",
    id: "meal_desc",
    label: "Descrição",
    type: "textarea",
  },
  {
    key: "notes",
    id: "meal_note",
    label: "Observação",
    type: "textarea",
  },
];

export function MealsPage() {
  const controller = useMealsPageController();
  const selectedCount = controller.selectedIds.length;
  const { filteredItems, search, setSearch, sortBy, setSortBy } = controller;

  const columns = useMemo<GridColDef<MealModel>[]>(
    () => [
      { field: "title", headerName: "Título", flex: 1.4, minWidth: 180 },
      { field: "type", headerName: "Tipo", flex: 0.9, minWidth: 120 },
      { field: "calories", headerName: "Calorias", type: "number", flex: 0.7, minWidth: 110 },
      {
        field: "dateTime",
        headerName: "Data e hora",
        flex: 1,
        minWidth: 180,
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
    ({ row, selected, toggleSelect }: { row: MealModel; selected: boolean; toggleSelect: (checked: boolean) => void }) => (
      <SelectableMobileRowCard
        selected={selected}
        onToggleSelected={toggleSelect}
        selectionLabel={selected ? `Desmarcar refeição ${row.title}` : `Selecionar refeição ${row.title}`}
        title={row.title}
        subtitle={`${row.type} - ${row.calories} kcal${row.dateTime ? ` - ${formatDateTime(row.dateTime)}` : ""}`}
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
        key="mealSearch"
        id="mealSearch"
        label="Buscar"
        type="search"
        placeholder="Título, tipo ou descrição"
        value={search}
        onChange={handleSearchChange}
      />,
      <FormControl key="mealSort">
        <InputLabel id="mealSortLabel">Ordenar por</InputLabel>
        <Select
          id="mealSort"
          labelId="mealSortLabel"
          label="Ordenar por"
          value={sortBy}
          onChange={handleSortChange}
        >
          <MenuItem value="recent">Mais recentes</MenuItem>
          <MenuItem value="oldest">Mais antigas</MenuItem>
          <MenuItem value="title">Título (A-Z)</MenuItem>
          <MenuItem value="calories-desc">Calorias (maior)</MenuItem>
          <MenuItem value="calories-asc">Calorias (menor)</MenuItem>
        </Select>
      </FormControl>,
      <Typography key="meals_meta" variant="body2" color="text.secondary" className="dashboard-inline-meta">
        {filteredItems.length === 1 ? "1 resultado" : `${filteredItems.length} resultados`} · {selectedCount === 1 ? "1 selecionada" : `${selectedCount} selecionadas`}
      </Typography>,
    ],
    [filteredItems.length, handleSearchChange, handleSortChange, search, sortBy, selectedCount]
  );

  const cardActions = useMemo(
    () => [
      <AppButton
        key="meals_add"
        type="button"
        id="addMeal"
        action="primary"
        startIcon={<AddRoundedIcon />}
        onClick={controller.openCreateModal}
        disabled={controller.refreshing}
      >
        Registrar
      </AppButton>,
      <AppButton
        key="meals_delete"
        type="button"
        id="bulkDeleteMeals"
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
      id: "mealList",
      rows: controller.filteredItems,
      columns,
      loading: controller.loading,
      processing: controller.refreshing,
      error: controller.error,
      selectedIds: controller.selectedIds,
      onSelectedIdsChange: controller.setSelectedIds,
      preferenceKey: "meals",
      loadingMessage: "Carregando refeições...",
      emptyMessage: "Nenhuma refeição encontrada. Ajuste os filtros ou registre uma nova refeição.",
      mobileSelectionLabel: `${selectedCount} ${selectedCount === 1 ? "refeição selecionada" : "refeições selecionadas"}`,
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
    <PageShell id="view-meals" ariaLabel="Refeições" layout="dashboard-page">
      <EntityListCard
        title="Refeições"
        subtitle="Registre refeições, acompanhe calorias e consulte seu histórico alimentar."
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
        titleEdit="Editar refeição"
        titleCreate="Nova refeição"
        helperText="Informe os dados obrigatórios para registrar a refeição."
        formId="mealForm"
        submitButtonId="saveMeal"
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

