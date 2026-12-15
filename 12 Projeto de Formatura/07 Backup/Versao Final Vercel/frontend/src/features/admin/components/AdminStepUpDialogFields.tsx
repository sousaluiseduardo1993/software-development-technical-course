import type { ChangeEvent, ReactElement } from "react";
import { AppInput, AppStack } from "@/shared/components";

type AdminStepUpDialogFieldsProps = {
  refreshing: boolean;
  password: string;
  onPasswordChange: (value: string) => void;
};

export function AdminStepUpDialogFields({
  refreshing,
  password,
  onPasswordChange,
}: AdminStepUpDialogFieldsProps): ReactElement {
  return (
    <AppStack spacing={1}>
      <AppInput
        autoFocus
        label="Senha"
        type="password"
        fullWidth
        disabled={refreshing}
        value={password}
        onChange={(event: ChangeEvent<HTMLInputElement>) => onPasswordChange(event.target.value)}
      />
    </AppStack>
  );
}
