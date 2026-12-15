import type { ReactElement } from "react";
import { ConfirmDialog } from "@/shared/components";
import { AdminStepUpDialogFields } from "@/features/admin/components/AdminStepUpDialogFields";

type AdminStepUpDialogProps = {
  open: boolean;
  refreshing: boolean;
  password: string;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  onPasswordChange: (value: string) => void;
};

export function AdminStepUpDialog({
  open,
  refreshing,
  password,
  onClose,
  onConfirm,
  onPasswordChange,
}: AdminStepUpDialogProps): ReactElement {
  return (
    <ConfirmDialog
      open={open}
      onClose={onClose}
      onConfirm={onConfirm}
      maxWidth="xs"
      title="Confirmação de senha admin"
      confirmText="Confirmar"
      destructive={false}
      intent="warning"
      busy={refreshing}
      disableConfirm={!String(password || "").trim()}
    >
      <AdminStepUpDialogFields
        refreshing={refreshing}
        password={password}
        onPasswordChange={onPasswordChange}
      />
    </ConfirmDialog>
  );
}
