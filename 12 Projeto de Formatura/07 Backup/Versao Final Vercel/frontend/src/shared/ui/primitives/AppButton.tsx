import { forwardRef } from "react";
import type { ComponentProps } from "react";
import { ActionButton } from "@/shared/ui/system/ActionButton";

export type AppButtonProps = ComponentProps<typeof ActionButton>;

export const AppButton = forwardRef<HTMLButtonElement, AppButtonProps>(function AppButton(
  props,
  ref
) {
  return <ActionButton ref={ref} {...props} />;
});

AppButton.displayName = "AppButton";

