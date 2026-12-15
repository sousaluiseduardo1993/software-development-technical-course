import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  agendaService,
  buildAgendaPayload,
  normalizeAgenda,
} from "@/features/agenda/services/agendaService";
import type { AgendaModel } from "@/types/models";
import type { Identifier } from "@/types/global";
import { queryKeys } from "@/services/api/queryKeys";
import { useNotify } from "@/shared/notifications/NotificationProvider";
import { useDashboardActions } from "@/shared/context/DashboardActionsContext";
import { useDestructiveConfirmController } from "@/shared/hooks/useDestructiveConfirmController";
import { useListFilterController } from "@/shared/hooks/useListFilterController";
import { toDateTimeValue } from "@/shared/ui/dashboard/entityCrudUi";

type AgendaForm = {
  title: string;
  description: string;
  date: string;
  time: string;
};

type AgendaConfirmPayload =
  | {
      mode: "single";
      id: Identifier;
    }
  | {
      mode: "bulk";
      ids: Identifier[];
    };

const INITIAL_FORM: Readonly<AgendaForm> = Object.freeze({
  title: "",
  description: "",
  date: "",
  time: "09:00",
});

const SORTERS: Readonly<
  Record<"closest" | "farthest" | "title", (a: AgendaModel, b: AgendaModel) => number>
> = Object.freeze({
  closest: (a, b) => toDateTimeValue(a) - toDateTimeValue(b),
  farthest: (a, b) => toDateTimeValue(b) - toDateTimeValue(a),
  title: (a, b) => a.title.localeCompare(b.title, "pt-BR"),
});

function toErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.trim()) return error.message;
  return fallback;
}

function buildEditForm(item: AgendaModel): AgendaForm {
  return {
    title: item.title,
    description: item.description,
    date: item.date,
    time: item.time,
  };
}

function validateForm(form: AgendaForm): string {
  const title = String(form.title || "").trim();
  if (title.length < 3) {
    return "O título precisa ter pelo menos 3 caracteres.";
  }
  if (!form.date || !form.time) {
    return "Preencha data e hora.";
  }
  return "";
}

export function useAgendaPageController() {
  const queryClient = useQueryClient();
  const { notify } = useNotify();
  const { pendingCreateKey, clearPendingCreate, registerDeleteHandler } = useDashboardActions();

  const [actionError, setActionError] = useState("");
  const [form, setForm] = useState<AgendaForm>({ ...INITIAL_FORM });
  const [editingId, setEditingId] = useState<Identifier | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Identifier[]>([]);

  const { state: confirmDialogState, openConfirm, closeConfirm } =
    useDestructiveConfirmController<AgendaConfirmPayload>({ confirmText: "Remover" });

  const query = useQuery({
    queryKey: queryKeys.agenda,
    queryFn: agendaService.list,
  });

  const invalidateAgenda = useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.agenda }),
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications }),
      queryClient.invalidateQueries({ queryKey: queryKeys.notificationsSummary }),
    ]);
  }, [queryClient]);

  const createMutation = useMutation({
    mutationFn: agendaService.create,
    onSuccess: invalidateAgenda,
    onError: (error: unknown) =>
      setActionError(toErrorMessage(error, "Falha ao criar evento.")),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: ReturnType<typeof buildAgendaPayload> }) =>
      agendaService.update(id, payload),
    onSuccess: invalidateAgenda,
    onError: (error: unknown) =>
      setActionError(toErrorMessage(error, "Falha ao atualizar evento.")),
  });

  const removeMutation = useMutation({
    mutationFn: agendaService.remove,
    onSuccess: invalidateAgenda,
    onError: (error: unknown) =>
      setActionError(toErrorMessage(error, "Falha ao remover evento.")),
  });

  const bulkRemoveMutation = useMutation({
    mutationFn: agendaService.bulkRemove,
    onSuccess: invalidateAgenda,
    onError: (error: unknown) =>
      setActionError(toErrorMessage(error, "Falha ao remover eventos selecionados.")),
  });

  const refreshing =
    createMutation.isPending ||
    updateMutation.isPending ||
    removeMutation.isPending ||
    bulkRemoveMutation.isPending;

  const items = useMemo(() => normalizeAgenda(query.data || []), [query.data]);

  const {
    search,
    setSearch,
    sortBy,
    setSortBy,
    filteredItems,
  } = useListFilterController<AgendaModel>({
    items,
    initialSearch: "",
    initialSortBy: "closest",
    defaultSorter: "closest",
    sorters: SORTERS,
    buildSearchText: (item) => `${item.title} ${item.description}`,
  });

  useEffect(() => {
    if (pendingCreateKey !== "agenda") return;
    setForm({ ...INITIAL_FORM });
    setEditingId(null);
    setModalOpen(true);
    clearPendingCreate();
  }, [clearPendingCreate, pendingCreateKey]);

  useEffect(() => {
    return registerDeleteHandler("agenda", () => {
      if (!selectedIds.length) {
        notify("Nenhum evento selecionado.", "info");
        return;
      }

      openConfirm({
        title: "Remover eventos",
        description: `Deseja remover ${selectedIds.length} ${selectedIds.length === 1 ? "evento selecionado" : "eventos selecionados"}?`,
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

  const openEditModal = useCallback((item: AgendaModel) => {
    setActionError("");
    setEditingId(item.id);
    setForm(buildEditForm(item));
    setModalOpen(true);
  }, []);

  const onChangeField = useCallback(
    <TField extends keyof AgendaForm>(field: TField, value: AgendaForm[TField]) => {
      setForm((current) => ({ ...current, [field]: value }));
    },
    []
  );

  const onDeleteSingle = useCallback(
    (item: AgendaModel) => {
      if (!item?.id) {
        notify("Nenhum evento selecionado.", "info");
        return;
      }

      openConfirm({
        title: "Remover evento",
        description: `Deseja remover o evento "${item.title || "selecionado"}"?`,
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
      notify("Nenhum evento selecionado.", "info");
      return;
    }

    openConfirm({
      title: "Remover eventos",
      description: `Deseja remover ${selectedIds.length} ${selectedIds.length === 1 ? "evento selecionado" : "eventos selecionados"}?`,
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
        const payload = buildAgendaPayload(form);
        if (editingId) {
          await updateMutation.mutateAsync({ id: String(editingId), payload });
          notify("Evento atualizado.", "success");
        } else {
          await createMutation.mutateAsync(payload);
          notify("Evento criado.", "success");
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
        notify("Evento removido.", "success");
      } else {
        const ids = payload.ids;
        if (!ids.length) {
          closeConfirm();
          notify("Nenhum evento selecionado.", "info");
          return;
        }

        await bulkRemoveMutation.mutateAsync(ids.map((id) => String(id)));
        setSelectedIds((current) => current.filter((id) => !ids.includes(id)));
        notify("Eventos removidos.", "success");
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
