import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  buildMealPayload,
  mealsService,
  normalizeMeals,
} from "@/features/meals/services/mealsService";
import type { MealModel } from "@/types/models";
import type { Identifier } from "@/types/global";
import { queryKeys } from "@/services/api/queryKeys";
import { useNotify } from "@/shared/notifications/NotificationProvider";
import { useDashboardActions } from "@/shared/context/DashboardActionsContext";
import { useDestructiveConfirmController } from "@/shared/hooks/useDestructiveConfirmController";
import { useListFilterController } from "@/shared/hooks/useListFilterController";
import { compareDateDesc } from "@/shared/ui/dashboard/entityCrudUi";

type MealForm = {
  title: string;
  type: string;
  calories: number;
  dateTime: string;
  description: string;
  notes: string;
};

type MealConfirmPayload =
  | {
      mode: "single";
      id: Identifier;
    }
  | {
      mode: "bulk";
      ids: Identifier[];
    };

const INITIAL_FORM: Readonly<MealForm> = Object.freeze({
  title: "",
  type: "",
  calories: 0,
  dateTime: "",
  description: "",
  notes: "",
});

const SORTERS: Readonly<
  Record<
    "recent" | "oldest" | "title" | "calories-desc" | "calories-asc",
    (a: MealModel, b: MealModel) => number
  >
> = Object.freeze({
  recent: (a, b) => compareDateDesc(a, b),
  oldest: (a, b) => -compareDateDesc(a, b),
  title: (a, b) => a.title.localeCompare(b.title, "pt-BR"),
  "calories-desc": (a, b) => Number(b.calories) - Number(a.calories),
  "calories-asc": (a, b) => Number(a.calories) - Number(b.calories),
});

function toErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.trim()) return error.message;
  return fallback;
}

function buildEditForm(item: MealModel): MealForm {
  return {
    title: item.title,
    type: item.type,
    calories: item.calories,
    dateTime: item.dateTime,
    description: item.description,
    notes: item.notes,
  };
}

function validateForm(form: MealForm): string {
  const title = String(form.title || "").trim();
  const type = String(form.type || "").trim();

  if (title.length < 3) {
    return "O título da refeição precisa ter pelo menos 3 caracteres.";
  }
  if (type.length < 3) {
    return "Selecione um tipo de refeição válido.";
  }
  return "";
}

export function useMealsPageController() {
  const queryClient = useQueryClient();
  const { notify } = useNotify();
  const { pendingCreateKey, clearPendingCreate, registerDeleteHandler } = useDashboardActions();

  const [actionError, setActionError] = useState("");
  const [form, setForm] = useState<MealForm>({ ...INITIAL_FORM });
  const [editingId, setEditingId] = useState<Identifier | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Identifier[]>([]);

  const { state: confirmDialogState, openConfirm, closeConfirm } =
    useDestructiveConfirmController<MealConfirmPayload>({ confirmText: "Remover" });

  const query = useQuery({
    queryKey: queryKeys.meals,
    queryFn: mealsService.list,
  });

  const invalidateMeals = useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.meals }),
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications }),
      queryClient.invalidateQueries({ queryKey: queryKeys.notificationsSummary }),
    ]);
  }, [queryClient]);

  const createMutation = useMutation({
    mutationFn: mealsService.create,
    onSuccess: invalidateMeals,
    onError: (error: unknown) =>
      setActionError(toErrorMessage(error, "Falha ao criar refeição.")),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: ReturnType<typeof buildMealPayload> }) =>
      mealsService.update(id, payload),
    onSuccess: invalidateMeals,
    onError: (error: unknown) =>
      setActionError(toErrorMessage(error, "Falha ao atualizar refeição.")),
  });

  const removeMutation = useMutation({
    mutationFn: mealsService.remove,
    onSuccess: invalidateMeals,
    onError: (error: unknown) =>
      setActionError(toErrorMessage(error, "Falha ao remover refeição.")),
  });

  const bulkRemoveMutation = useMutation({
    mutationFn: mealsService.bulkRemove,
    onSuccess: invalidateMeals,
    onError: (error: unknown) =>
      setActionError(toErrorMessage(error, "Falha ao remover refeições selecionadas.")),
  });

  const refreshing =
    createMutation.isPending ||
    updateMutation.isPending ||
    removeMutation.isPending ||
    bulkRemoveMutation.isPending;

  const items = useMemo(() => normalizeMeals(query.data || []), [query.data]);

  const {
    search,
    setSearch,
    sortBy,
    setSortBy,
    filteredItems,
  } = useListFilterController<MealModel>({
    items,
    initialSearch: "",
    initialSortBy: "recent",
    defaultSorter: "recent",
    sorters: SORTERS,
    buildSearchText: (item) => `${item.title} ${item.type} ${item.description}`,
  });

  useEffect(() => {
    if (pendingCreateKey !== "meals") return;
    setForm({ ...INITIAL_FORM });
    setEditingId(null);
    setModalOpen(true);
    clearPendingCreate();
  }, [clearPendingCreate, pendingCreateKey]);

  useEffect(() => {
    return registerDeleteHandler("meals", () => {
      if (!selectedIds.length) {
        notify("Nenhuma refeição selecionada.", "info");
        return;
      }

      openConfirm({
        title: "Remover refeições",
        description: `Deseja remover ${selectedIds.length} ${selectedIds.length === 1 ? "refeição selecionada" : "refeições selecionadas"}?`,
        confirmText: "Remover",
        payload: {
          mode: "bulk",
          ids: [...selectedIds],
        },
      });
    });
  }, [notify, openConfirm, registerDeleteHandler, selectedIds]);

  const openCreateModal = useCallback(() => {
    setActionError("");
    setEditingId(null);
    setForm({ ...INITIAL_FORM });
    setModalOpen(true);
  }, []);

  const openEditModal = useCallback((item: MealModel) => {
    setActionError("");
    setEditingId(item.id);
    setForm(buildEditForm(item));
    setModalOpen(true);
  }, []);

  const onChangeField = useCallback(
    <TField extends keyof MealForm>(field: TField, value: MealForm[TField]) => {
      setForm((current) => ({ ...current, [field]: value }));
    },
    []
  );

  const onDeleteSingle = useCallback(
    (item: MealModel) => {
      if (!item?.id) {
        notify("Nenhuma refeição selecionada.", "info");
        return;
      }

      openConfirm({
        title: "Remover refeição",
        description: `Deseja remover a refeição "${item.title || "selecionada"}"?`,
        confirmText: "Remover",
        payload: {
          mode: "single",
          id: item.id,
        },
      });
    },
    [notify, openConfirm]
  );

  const openBulkDelete = useCallback(() => {
    if (!selectedIds.length) {
      notify("Nenhuma refeição selecionada.", "info");
      return;
    }

    openConfirm({
      title: "Remover refeições",
      description: `Deseja remover ${selectedIds.length} ${selectedIds.length === 1 ? "refeição selecionada" : "refeições selecionadas"}?`,
      confirmText: "Remover",
      payload: {
        mode: "bulk",
        ids: [...selectedIds],
      },
    });
  }, [notify, openConfirm, selectedIds]);

  const onSubmit = useCallback(
    async (event: Pick<FormEvent, "preventDefault">) => {
      event.preventDefault();
      setActionError("");

      const validationError = validateForm(form);
      if (validationError) {
        setActionError(validationError);
        notify(validationError, "error");
        return;
      }

      try {
        const payload = buildMealPayload(form);
        if (editingId) {
          await updateMutation.mutateAsync({ id: String(editingId), payload });
          notify("Refeicao atualizada.", "success");
        } else {
          await createMutation.mutateAsync(payload);
          notify("Refeicao registrada.", "success");
        }

        setModalOpen(false);
        setEditingId(null);
        setForm({ ...INITIAL_FORM });
      } catch {
        // handled by mutation onError
      }
    },
    [createMutation, editingId, form, notify, updateMutation]
  );

  const onConfirmDelete = useCallback(async () => {
    const payload = confirmDialogState.payload;
    if (!payload) {
      closeConfirm();
      return;
    }

    try {
      if (payload.mode === "single") {
        await removeMutation.mutateAsync(String(payload.id));
        setSelectedIds((current) => current.filter((id) => id !== payload.id));
        notify("Refeicao removida.", "success");
      } else {
        const ids = payload.ids;
        if (!ids.length) {
          closeConfirm();
          notify("Nenhuma refeição selecionada.", "info");
          return;
        }

        await bulkRemoveMutation.mutateAsync(ids.map((id) => String(id)));
        setSelectedIds((current) => current.filter((id) => !ids.includes(id)));
        notify("Refeições removidas.", "success");
      }

      closeConfirm();
    } catch {
      // handled by mutation onError
    }
  }, [bulkRemoveMutation, closeConfirm, confirmDialogState.payload, notify, removeMutation]);

  const confirmDialog = useMemo(() => {
    const payload = confirmDialogState.payload;
    const ids = payload?.mode === "bulk" ? payload.ids : [];
    const isSingle = payload?.mode === "single";
    const disableConfirm = isSingle ? !payload?.id : !ids.length;

    return {
      open: Boolean(confirmDialogState.open),
      title: confirmDialogState.title || "Confirmar ação",
      description: confirmDialogState.description || "",
      confirmText: confirmDialogState.confirmText || "Remover",
      busy: refreshing,
      disableConfirm,
    };
  }, [confirmDialogState, refreshing]);

  return {
    items,
    filteredItems,
    search,
    setSearch,
    sortBy,
    setSortBy,
    selectedIds,
    setSelectedIds,
    loading: query.isLoading,
    refreshing,
    error: actionError || query.error?.message || "",
    modalOpen,
    setModalOpen,
    form,
    editingId,
    confirmDialog,
    openCreateModal,
    openEditModal,
    openBulkDelete,
    onDeleteSingle,
    onChangeField,
    onSubmit,
    onConfirmDelete,
    closeConfirmDialog: closeConfirm,
  };
}
