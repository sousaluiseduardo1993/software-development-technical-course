import { FormControl, Input as NBInput } from "native-base";
import type { IInputProps } from "native-base";

type InputProps = IInputProps & {
  label?: string;
  errorMessage?: string;
};

export function Input({ label, errorMessage, ...rest }: InputProps) {
  const invalid = Boolean(errorMessage);

  return (
    <FormControl isInvalid={invalid} mb={4}>
      {label ? (
        <FormControl.Label _text={{ color: "text.secondary", fontWeight: "semibold" }}>
          {label}
        </FormControl.Label>
      ) : null}
      <NBInput
        borderColor={invalid ? "error.500" : "border.default"}
        _focus={{
          borderColor: "primary.500",
        }}
        {...rest}
      />
      {errorMessage ? <FormControl.ErrorMessage>{errorMessage}</FormControl.ErrorMessage> : null}
    </FormControl>
  );
}
