import type { ComponentProps } from "react";
import { FormDialog } from "@/shared/ui/system/FormDialog";

export type AppDialogProps = ComponentProps<typeof FormDialog>;

export function AppDialog(props: AppDialogProps) {
  return <FormDialog {...props} />;
}

