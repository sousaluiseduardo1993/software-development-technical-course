import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  buildWorkoutPayload,
  normalizeWorkouts,
  workoutsService,
} from "@/features/workouts/services/workoutsService";
import type { WorkoutModel } from "@/types/models";
import type { Identifier } from "@/types/global";
import { queryKeys } from "@/services/api/queryKeys";
import { useNotify } from "@/shared/notifications/NotificationProvider";
import { useDashboardActions } from "@/shared/context/DashboardActionsContext";
import { useDestructiveConfirmController } from "@/shared/hooks/useDestructiveConfirmController";
import { useListFilterController } from "@/shared/hooks/useListFilterController";
import { compareDateDesc } from "@/shared/ui/dashboard/entityCrudUi";

type WorkoutForm = {
  type: string;
  muscleGroup: string;
  durationMin: number;
  dateTime: string;
  notes: string;
};

type WorkoutConfirmPayload =
  | {
      mode: "single";
      id: Identifier;
    }
  | {
      mode: "bulk";
      ids: Identifier[];
    };

const INITIAL_FORM: Readonly<WorkoutForm> = Object.freeze({
  type: "",
  muscleGroup: "",
  durationMin: 30,
  dateTime: "",
  notes: "",
});

const SORTERS: Readonly<
  Record<
    "recent" | "oldest" | "title" | "duration-desc" | "duration-asc",
    (a: WorkoutModel, b: WorkoutModel) => number
  >
> = Object.freeze({
  recent: (a, b) => compareDateDesc(a, b),
  oldest: (a, b) => -compareDateDesc(a, b),
  title: (a, b) => a.type.localeCompare(b.type, "pt-BR"),
  "duration-desc": (a, b) => Number(b.durationMin) - Number(a.durationMin),
  "duration-asc": (a, b) => Number(a.durationMin) - Number(b.durationMin),
});

function toErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.trim()) return error.message;
  return fallback;
}

function buildEditForm(item: WorkoutModel): WorkoutForm {
  return {
    type: item.type,
    muscleGroup: item.muscleGroup,
    durationMin: item.durationMin,
    dateTime: item.dateTime,
    notes: item.notes,
  };
}

function validateForm(form: WorkoutForm): string {
  const type = String(form.type || "").trim();
  const muscleGroup = String(form.muscleGroup || "").trim();

  if (type.length < 3) {
    return "O tipo do treino precisa ter pelo menos 3 caracteres.";
  }
  if (muscleGroup.length < 3) {
    return "O grupo muscular precisa ter pelo menos 3 caracteres.";
  }
  return "";
}

export function useWorkoutsPageController() {
  const queryClient = useQueryClient();
  const { notify } = useNotify();
  const { pendingCreateKey, clearPendingCreate, registerDeleteHandler } = useDashboardActions();

  const [actionError, setActionError] = useState("");
  const [form, setForm] = useState<WorkoutForm>({ ...INITIAL_FORM });
  const [editingId, setEditingId] = useState<Identifier | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Identifier[]>([]);

  const { state: confirmDialogState, openConfirm, closeConfirm } =
    useDestructiveConfirmController<WorkoutConfirmPayload>({ confirmText: "Remover" });

  const query = useQuery({
    queryKey: queryKeys.workouts,
    queryFn: workoutsService.list,
  });

  const invalidateWorkouts = useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.workouts }),
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications }),
      queryClient.invalidateQueries({ queryKey: queryKeys.notificationsSummary }),
    ]);
  }, [queryClient]);

  const createMutation = useMutation({
    mutationFn: workoutsService.create,
    onSuccess: invalidateWorkouts,
    onError: (error: unknown) =>
      setActionError(toErrorMessage(error, "Falha ao criar treino.")),
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: ReturnType<typeof buildWorkoutPayload>;
    }) => workoutsService.update(id, payload),
    onSuccess: invalidateWorkouts,
    onError: (error: unknown) =>
      setActionError(toErrorMessage(error, "Falha ao atualizar treino.")),
  });

  const removeMutation = useMutation({
    mutationFn: workoutsService.remove,
    onSuccess: invalidateWorkouts,
    onError: (error: unknown) =>
      setActionError(toErrorMessage(error, "Falha ao remover treino.")),
  });

  const bulkRemoveMutation = useMutation({
    mutationFn: workoutsService.bulkRemove,
    onSuccess: invalidateWorkouts,
    onError: (error: unknown) =>
      setActionError(toErrorMessage(error, "Falha ao remover treinos selecionados.")),
  });

  const refreshing =
    createMutation.isPending ||
    updateMutation.isPending ||
    removeMutation.isPending ||
    bulkRemoveMutation.isPending;

  const items = useMemo(() => normalizeWorkouts(query.data || []), [query.data]);

  const {
    search,
    setSearch,
    sortBy,
    setSortBy,
    filteredItems,
  } = useListFilterController<WorkoutModel>({
    items,
    initialSearch: "",
    initialSortBy: "recent",
    defaultSorter: "recent",
    sorters: SORTERS,
    buildSearchText: (item) => `${item.type} ${item.muscleGroup} ${item.notes}`,
  });

  useEffect(() => {
    if (pendingCreateKey !== "workouts") return;
    setForm({ ...INITIAL_FORM });
    setEditingId(null);
    setModalOpen(true);
    clearPendingCreate();
  }, [clearPendingCreate, pendingCreateKey]);

  useEffect(() => {
    return registerDeleteHandler("workouts", () => {
      if (!selectedIds.length) {
        notify("Nenhum treino selecionado.", "info");
        return;
      }

      openConfirm({
        title: "Remover treinos",
        description: `Deseja remover ${selectedIds.length} ${selectedIds.length === 1 ? "treino selecionado" : "treinos selecionados"}?`,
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

  const openEditModal = useCallback((item: WorkoutModel) => {
    setActionError("");
    setEditingId(item.id);
    setForm(buildEditForm(item));
    setModalOpen(true);
  }, []);

  const onChangeField = useCallback(
    <TField extends keyof WorkoutForm>(field: TField, value: WorkoutForm[TField]) => {
      setForm((current) => ({ ...current, [field]: value }));
    },
    []
  );

  const onDeleteSingle = useCallback(
    (item: WorkoutModel) => {
      if (!item?.id) {
        notify("Nenhum treino selecionado.", "info");
        return;
      }

      openConfirm({
        title: "Remover treino",
        description: `Deseja remover o treino "${item.type || "selecionado"}"?`,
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
      notify("Nenhum treino selecionado.", "info");
      return;
    }

    openConfirm({
      title: "Remover treinos",
      description: `Deseja remover ${selectedIds.length} ${selectedIds.length === 1 ? "treino selecionado" : "treinos selecionados"}?`,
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
        const payload = buildWorkoutPayload(form);
        if (editingId) {
          await updateMutation.mutateAsync({ id: String(editingId), payload });
          notify("Treino atualizado.", "success");
        } else {
          await createMutation.mutateAsync(payload);
          notify("Treino registrado.", "success");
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
        notify("Treino removido.", "success");
      } else {
        const ids = payload.ids;
        if (!ids.length) {
          closeConfirm();
          notify("Nenhum treino selecionado.", "info");
          return;
        }

        await bulkRemoveMutation.mutateAsync(ids.map((id) => String(id)));
        setSelectedIds((current) => current.filter((id) => !ids.includes(id)));
        notify("Treinos removidos.", "success");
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
