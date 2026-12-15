import type { ChangeEvent, ReactElement } from "react";
import { AppInput, AppStack } from "@/shared/components";

type AdminDeleteDialogFieldsProps = {
  refreshing: boolean;
  deletePhrase: string;
  deleteEmailConfirm: string;
  deleteReason: string;
  selectedEmail: string;
  onDeletePhraseChange: (value: string) => void;
  onDeleteEmailConfirmChange: (value: string) => void;
  onDeleteReasonChange: (value: string) => void;
};

export function AdminDeleteDialogFields({
  refreshing,
  deletePhrase,
  deleteEmailConfirm,
  deleteReason,
  selectedEmail,
  onDeletePhraseChange,
  onDeleteEmailConfirmChange,
  onDeleteReasonChange,
}: AdminDeleteDialogFieldsProps): ReactElement {
  return (
    <AppStack spacing={1}>
      <AppInput
        label="Confirmação"
        placeholder="EXCLUIR"
        disabled={refreshing}
        value={deletePhrase}
        onChange={(event: ChangeEvent<HTMLInputElement>) => onDeletePhraseChange(event.target.value)}
      />
      <AppInput
        label="E-mail de confirmação"
        placeholder={selectedEmail || "usuario@dominio.com"}
        disabled={refreshing}
        value={deleteEmailConfirm}
        onChange={(event: ChangeEvent<HTMLInputElement>) =>
          onDeleteEmailConfirmChange(event.target.value)
        }
      />
      <AppInput
        label="Motivo"
        disabled={refreshing}
        value={deleteReason}
        onChange={(event: ChangeEvent<HTMLInputElement>) => onDeleteReasonChange(event.target.value)}
        multiline
        minRows={2}
      />
    </AppStack>
  );
}
