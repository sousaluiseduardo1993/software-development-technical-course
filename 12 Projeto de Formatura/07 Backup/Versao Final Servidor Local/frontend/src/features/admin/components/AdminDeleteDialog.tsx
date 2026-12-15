import type { ReactElement } from "react";
import { ConfirmDialog } from "@/shared/components";
import { AdminDeleteDialogFields } from "@/features/admin/components/AdminDeleteDialogFields";

type AdminDeleteDialogProps = {
  open: boolean;
  refreshing: boolean;
  deletePhrase: string;
  deleteEmailConfirm: string;
  deleteReason: string;
  selectedEmail: string;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  onDeletePhraseChange: (value: string) => void;
  onDeleteEmailConfirmChange: (value: string) => void;
  onDeleteReasonChange: (value: string) => void;
};

export function AdminDeleteDialog({
  open,
  refreshing,
  deletePhrase,
  deleteEmailConfirm,
  deleteReason,
  selectedEmail,
  onClose,
  onConfirm,
  onDeletePhraseChange,
  onDeleteEmailConfirmChange,
  onDeleteReasonChange,
}: AdminDeleteDialogProps): ReactElement {
  return (
    <ConfirmDialog
      open={open}
      onClose={onClose}
      onConfirm={onConfirm}
      maxWidth="sm"
      title="Soft delete de conta"
      description="Esta ação move a conta para soft delete por 30 dias. Digite EXCLUIR e confirme o e-mail do alvo."
      confirmText="Confirmar soft delete"
      confirmColor="error"
      intent="destructive"
      busy={refreshing}
      disableConfirm={String(deletePhrase || "").trim().toUpperCase() !== "EXCLUIR" || !String(deleteEmailConfirm || "").trim() || String(deleteReason || "").trim().length < 8}
    >
      <AdminDeleteDialogFields
        refreshing={refreshing}
        deletePhrase={deletePhrase}
        deleteEmailConfirm={deleteEmailConfirm}
        deleteReason={deleteReason}
        selectedEmail={selectedEmail}
        onDeletePhraseChange={onDeletePhraseChange}
        onDeleteEmailConfirmChange={onDeleteEmailConfirmChange}
        onDeleteReasonChange={onDeleteReasonChange}
      />
    </ConfirmDialog>
  );
}
