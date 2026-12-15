import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  buildHabitPayload,
  habitsService,
  normalizeHabits,
} from "@/features/habits/services/habitsService";
import type { HabitModel } from "@/types/models";
import type { Identifier } from "@/types/global";
import { queryKeys } from "@/services/api/queryKeys";
import { useNotify } from "@/shared/notifications/NotificationProvider";
import { useDashboardActions } from "@/shared/context/DashboardActionsContext";
import { useDestructiveConfirmController } from "@/shared/hooks/useDestructiveConfirmController";
import { useListFilterController } from "@/shared/hooks/useListFilterController";

type HabitForm = {
  title: string;
  time: string;
  active: boolean;
};

type HabitConfirmPayload =
  | {
      mode: "single";
      id: Identifier;
    }
  | {
      mode: "bulk";
      ids: Identifier[];
    };

const INITIAL_FORM: Readonly<HabitForm> = Object.freeze({
  title: "",
  time: "",
  active: true,
});

const SORTERS: Readonly<
  Record<"title-asc" | "title-desc" | "time-asc" | "time-desc", (a: HabitModel, b: HabitModel) => number>
> = Object.freeze({
  "title-asc": (a, b) => a.title.localeCompare(b.title, "pt-BR"),
  "title-desc": (a, b) => b.title.localeCompare(a.title, "pt-BR"),
  "time-asc": (a, b) => (a.time || "").localeCompare(b.time || "", "pt-BR"),
  "time-desc": (a, b) => (b.time || "").localeCompare(a.time || "", "pt-BR"),
});

function toErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.trim()) return error.message;
  return fallback;
}

function buildEditForm(item: HabitModel): HabitForm {
  return {
    title: item.title,
    time: item.time,
    active: item.active,
  };
}

function validateForm(form: HabitForm): string {
  const title = String(form.title || "").trim();
  if (title.length < 3) {
    return "O título do hábito precisa ter pelo menos 3 caracteres.";
  }
  return "";
}

export function useHabitsPageController() {
  const queryClient = useQueryClient();
  const { notify } = useNotify();
  const { pendingCreateKey, clearPendingCreate, registerDeleteHandler } = useDashboardActions();

  const [actionError, setActionError] = useState("");
  const [form, setForm] = useState<HabitForm>({ ...INITIAL_FORM });
  const [editingId, setEditingId] = useState<Identifier | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Identifier[]>([]);

  const { state: confirmDialogState, openConfirm, closeConfirm } =
    useDestructiveConfirmController<HabitConfirmPayload>({ confirmText: "Remover" });

  const query = useQuery({
    queryKey: queryKeys.habits,
    queryFn: habitsService.list,
  });

  const invalidateHabits = useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.habits }),
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications }),
      queryClient.invalidateQueries({ queryKey: queryKeys.notificationsSummary }),
    ]);
  }, [queryClient]);

  const createMutation = useMutation({
    mutationFn: habitsService.create,
    onSuccess: invalidateHabits,
    onError: (error: unknown) =>
      setActionError(toErrorMessage(error, "Falha ao criar hábito.")),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: ReturnType<typeof buildHabitPayload> }) =>
      habitsService.update(id, payload),
    onSuccess: invalidateHabits,
    onError: (error: unknown) =>
      setActionError(toErrorMessage(error, "Falha ao atualizar hábito.")),
  });

  const removeMutation = useMutation({
    mutationFn: habitsService.remove,
    onSuccess: invalidateHabits,
    onError: (error: unknown) =>
      setActionError(toErrorMessage(error, "Falha ao remover hábito.")),
  });

  const bulkRemoveMutation = useMutation({
    mutationFn: habitsService.bulkRemove,
    onSuccess: invalidateHabits,
    onError: (error: unknown) =>
      setActionError(toErrorMessage(error, "Falha ao remover hábitos selecionados.")),
  });

  const refreshing =
    createMutation.isPending ||
    updateMutation.isPending ||
    removeMutation.isPending ||
    bulkRemoveMutation.isPending;

  const items = useMemo(() => normalizeHabits(query.data || []), [query.data]);

  const {
    search,
    setSearch,
    sortBy,
    setSortBy,
    filteredItems,
  } = useListFilterController<HabitModel>({
    items,
    initialSearch: "",
    initialSortBy: "title-asc",
    defaultSorter: "title-asc",
    sorters: SORTERS,
    buildSearchText: (item) => `${item.title} ${item.time}`,
  });

  useEffect(() => {
    if (pendingCreateKey !== "habits") return;
    setForm({ ...INITIAL_FORM });
    setEditingId(null);
    setModalOpen(true);
    clearPendingCreate();
  }, [clearPendingCreate, pendingCreateKey]);

  useEffect(() => {
    return registerDeleteHandler("habits", () => {
      if (!selectedIds.length) {
        notify("Nenhum hábito selecionado.", "info");
        return;
      }

      openConfirm({
        title: "Remover hábitos",
        description: `Deseja remover ${selectedIds.length} ${selectedIds.length === 1 ? "hábito selecionado" : "hábitos selecionados"}?`,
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

  const openEditModal = useCallback((item: HabitModel) => {
    setActionError("");
    setEditingId(item.id);
    setForm(buildEditForm(item));
    setModalOpen(true);
  }, []);

  const onChangeField = useCallback(
    <TField extends keyof HabitForm>(field: TField, value: HabitForm[TField]) => {
      setForm((current) => ({ ...current, [field]: value }));
    },
    []
  );

  const onDeleteSingle = useCallback(
    (item: { id: Identifier; title?: string }) => {
      if (!item?.id) {
        notify("Nenhum hábito selecionado.", "info");
        return;
      }

      openConfirm({
        title: "Remover hábito",
        description: `Deseja remover o hábito "${item.title || "selecionado"}"?`,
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
      notify("Nenhum hábito selecionado.", "info");
      return;
    }

    openConfirm({
      title: "Remover hábitos",
      description: `Deseja remover ${selectedIds.length} ${selectedIds.length === 1 ? "hábito selecionado" : "hábitos selecionados"}?`,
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
        const payload = buildHabitPayload(form);
        if (editingId) {
          await updateMutation.mutateAsync({ id: String(editingId), payload });
          notify("Habito atualizado.", "success");
        } else {
          await createMutation.mutateAsync(payload);
          notify("Habito criado.", "success");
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
        await removeMutation.mutateAsync(payload.id);
        setSelectedIds((current) => current.filter((id) => id !== payload.id));
        notify("Habito removido.", "success");
      } else {
        const ids = payload.ids;
        if (!ids.length) {
          closeConfirm();
          notify("Nenhum hábito selecionado.", "info");
          return;
        }

        await bulkRemoveMutation.mutateAsync(ids);
        setSelectedIds((current) => current.filter((id) => !ids.includes(id)));
        notify("Hábitos removidos.", "success");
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

