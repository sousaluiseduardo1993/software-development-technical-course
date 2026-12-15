import { memo, type ChangeEvent, type FormEvent, type ReactElement } from "react";
import { Typography } from "@/shared/ui/mui";
import { AppStack, AppInput, FormDialog } from "@/shared/components";

type HydrationGoalModalProps = {
  open: boolean;
  goalValue: number;
  refreshing: boolean;
  onClose: () => void;
  onSubmit: (event: Pick<FormEvent, "preventDefault">) => void | Promise<void>;
  onGoalValueChange: (value: number) => void;
};

function HydrationGoalModalComponent({
  open,
  goalValue,
  refreshing,
  onClose,
  onSubmit,
  onGoalValueChange,
}: HydrationGoalModalProps): ReactElement {
  const handleGoalValueChange = (event: ChangeEvent<HTMLInputElement>): void => {
    onGoalValueChange(Number(event.target.value) || 0);
  };

  return (
    <FormDialog
      overlayVariant="soft"
      closeOnOverlayClick
      open={open}
      onClose={onClose}
      title="Ajustar meta diária"
      maxWidth="xs"
      formId="hydrationGoalForm"
      onSubmit={onSubmit}
      submitButtonId="saveGoal"
      submitDisabled={refreshing}
      busy={refreshing}
    >
      <Typography variant="body2" color="text.secondary" className="dashboard-form-help">
        Defina sua meta diária de hidratação em mililitros.
      </Typography>

      <AppStack spacing={1.5}>
        <AppInput
          id="hydration_goal"
          autoFocus
          label="Meta (ml)"
          type="number"
          inputProps={{ min: 500, step: 50 }}
          required
          disabled={refreshing}
          value={goalValue}
          onChange={handleGoalValueChange}
        />
      </AppStack>
    </FormDialog>
  );
}

export const HydrationGoalModal = memo(HydrationGoalModalComponent);
HydrationGoalModal.displayName = "HydrationGoalModal";
