import type { ChangeEvent, FormEventHandler } from "react";
import { Checkbox, FormControlLabel, MenuItem, Typography } from "@mui/material";
import type { TextFieldProps as MuiTextFieldProps } from "@mui/material";
import { AppInput, AppStack } from "@/shared/components";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";
import { FormDialog } from "@/shared/ui/system";
import type { FormDialogProps } from "@/shared/ui/system";
import {
  fromDayjsDate,
  fromDayjsDateTime,
  fromDayjsTime,
  toDayjsDate,
  toDayjsDateTime,
  toDayjsTime,
} from "@/shared/utils/date";

type EntityFieldType =
  | "text"
  | "email"
  | "password"
  | "number"
  | "textarea"
  | "checkbox"
  | "select"
  | "datetime"
  | "date"
  | "time";

type EntityFieldOption = {
  value: string | number;
  label: string;
};

type EntityFormField = {
  key: string;
  id: string;
  label: string;
  type?: EntityFieldType | string;
  required?: boolean;
  disabled?: boolean;
  options?: EntityFieldOption[];
  selectProps?: MuiTextFieldProps["SelectProps"];
  helperText?: string;
  ampm?: boolean;
  placeholder?: string;
  autoComplete?: string;
  multiline?: boolean;
  minRows?: number;
  inputLabelProps?: MuiTextFieldProps["InputLabelProps"];
  inputProps?: MuiTextFieldProps["inputProps"];
  minLength?: number;
  min?: number;
  step?: number;
};

export type EntityFormDialogProps<TForm extends object> = {
  open: boolean;
  editingId?: string | number | null;
  form: TForm;
  refreshing?: boolean;
  onClose: () => void;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onChangeField: <TField extends keyof TForm>(key: TField, value: TForm[TField]) => void;
  titleEdit?: string;
  titleCreate?: string;
  helperText?: string;
  formId?: string;
  submitButtonId?: string;
  fields?: EntityFormField[];
  maxWidth?: FormDialogProps["maxWidth"];
  overlayVariant?: FormDialogProps["overlayVariant"];
  closeOnOverlayClick?: FormDialogProps["closeOnOverlayClick"];
};

function renderSelectField<TForm extends object>(
  field: EntityFormField,
  value: unknown,
  refreshing: boolean,
  onChangeField: EntityFormDialogProps<TForm>["onChangeField"]
) {
  return (
    <AppInput
      id={field.id}
      key={field.key}
      select
      label={field.label}
      value={value as string | number | readonly string[] | undefined}
      required={Boolean(field.required)}
      disabled={refreshing || Boolean(field.disabled)}
      onChange={(event: ChangeEvent<HTMLInputElement>) =>
        onChangeField(field.key as keyof TForm, event.target.value as TForm[keyof TForm])
      }
      SelectProps={field.selectProps}
      helperText={field.helperText}
    >
      {(field.options || []).map((option) => (
        <MenuItem key={`${field.key}_${option.value}`} value={option.value}>
          {option.label}
        </MenuItem>
      ))}
    </AppInput>
  );
}

function renderDateLikeField<TForm extends object>(
  field: EntityFormField,
  value: unknown,
  refreshing: boolean,
  onChangeField: EntityFormDialogProps<TForm>["onChangeField"]
) {
  const optionalAmPmProp = field.ampm !== undefined ? { ampm: field.ampm } : {};
  if (field.type === "datetime") {
    return (
      <DateTimePicker
        key={field.key}
        label={field.label}
        value={toDayjsDateTime(value)}
        onChange={(nextValue) =>
          onChangeField(
            field.key as keyof TForm,
            fromDayjsDateTime(nextValue) as TForm[keyof TForm]
          )
        }
        disabled={refreshing || Boolean(field.disabled)}
        slotProps={{
          textField: {
            id: field.id,
            required: Boolean(field.required),
            disabled: refreshing || Boolean(field.disabled),
            helperText: field.helperText,
          },
        }}
      />
    );
  }

  if (field.type === "date") {
    return (
      <DatePicker
        key={field.key}
        label={field.label}
        value={toDayjsDate(value)}
        onChange={(nextValue) =>
          onChangeField(field.key as keyof TForm, fromDayjsDate(nextValue) as TForm[keyof TForm])
        }
        disabled={refreshing || Boolean(field.disabled)}
        slotProps={{
          textField: {
            id: field.id,
            required: Boolean(field.required),
            disabled: refreshing || Boolean(field.disabled),
            helperText: field.helperText,
          },
        }}
      />
    );
  }

  return (
    <TimePicker
      key={field.key}
      label={field.label}
      {...optionalAmPmProp}
      value={toDayjsTime(value)}
      onChange={(nextValue) =>
        onChangeField(field.key as keyof TForm, fromDayjsTime(nextValue) as TForm[keyof TForm])
      }
      disabled={refreshing || Boolean(field.disabled)}
      slotProps={{
        textField: {
          id: field.id,
          required: Boolean(field.required),
          disabled: refreshing || Boolean(field.disabled),
          helperText: field.helperText,
        },
      }}
    />
  );
}

function renderField<TForm extends object>(
  field: EntityFormField,
  form: TForm,
  refreshing: boolean,
  onChangeField: EntityFormDialogProps<TForm>["onChangeField"]
) {
  const value =
    typeof form === "object" && form !== null ? Reflect.get(form, field.key) : undefined;

  if (field.type === "checkbox") {
    return (
      <FormControlLabel
        key={field.key}
        control={
          <Checkbox
            id={field.id}
            checked={Boolean(value)}
            disabled={refreshing || Boolean(field.disabled)}
            onChange={(event: ChangeEvent<HTMLInputElement>) =>
              onChangeField(field.key as keyof TForm, event.target.checked as TForm[keyof TForm])
            }
          />
        }
        label={field.label}
      />
    );
  }

  if (field.type === "select") {
    return renderSelectField(field, value, refreshing, onChangeField);
  }

  if (field.type === "datetime" || field.type === "date" || field.type === "time") {
    return renderDateLikeField(field, value, refreshing, onChangeField);
  }

  return (
    <AppInput
      id={field.id}
      key={field.key}
      label={field.label}
      type={field.type || "text"}
      required={Boolean(field.required)}
      disabled={refreshing || Boolean(field.disabled)}
      value={value as string | number | readonly string[] | undefined}
      onChange={(event: ChangeEvent<HTMLInputElement>) =>
        onChangeField(field.key as keyof TForm, event.target.value as TForm[keyof TForm])
      }
      placeholder={field.placeholder}
      autoComplete={field.autoComplete}
      multiline={field.multiline || field.type === "textarea"}
      minRows={field.minRows || (field.type === "textarea" ? 2 : undefined)}
      InputLabelProps={field.inputLabelProps}
      inputProps={{
        ...(field.inputProps || {}),
        ...(field.minLength ? { minLength: field.minLength } : {}),
        ...(field.min != null ? { min: field.min } : {}),
        ...(field.step != null ? { step: field.step } : {}),
      }}
      helperText={field.helperText}
    />
  );
}

export function EntityFormDialog<TForm extends object>({
  open,
  editingId,
  form,
  refreshing = false,
  onClose,
  onSubmit,
  onChangeField,
  titleEdit = "Editar registro",
  titleCreate = "Novo registro",
  helperText = "",
  formId = "entityForm",
  submitButtonId = "saveEntity",
  fields = [],
  maxWidth = "sm",
  overlayVariant = "none",
  closeOnOverlayClick = false,
}: EntityFormDialogProps<TForm>) {
  return (
    <FormDialog
      open={open}
      onClose={onClose}
      title={editingId ? titleEdit : titleCreate}
      maxWidth={maxWidth}
      formId={formId}
      onSubmit={onSubmit}
      submitButtonId={submitButtonId}
      submitDisabled={refreshing}
      busy={refreshing}
      overlayVariant={overlayVariant}
      closeOnOverlayClick={closeOnOverlayClick}
    >
      {helperText ? (
        <Typography variant="body2" color="text.secondary" className="dashboard-form-help">
          {helperText}
        </Typography>
      ) : null}
      <AppStack spacing={1.5}>
        {fields.map((field) => renderField(field, form, refreshing, onChangeField))}
      </AppStack>
    </FormDialog>
  );
}
