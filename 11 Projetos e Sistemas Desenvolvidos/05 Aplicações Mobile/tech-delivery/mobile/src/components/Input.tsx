import { FormControl, Input as NBInput } from "native-base";
import type { IInputProps } from "native-base";

type InputProps = IInputProps & {
  label?: string;
  errorMessage?: string;
};

export function Input({ label, errorMessage, ...rest }: InputProps) {
  const invalid = Boolean(errorMessage);

  return (
    <FormControl isInvalid={invalid} mb={3}>
      {label ? (
        <FormControl.Label _text={{ color: "slate.700", fontWeight: "semibold" }}>
          {label}
        </FormControl.Label>
      ) : null}
      <NBInput
        h={12}
        borderWidth={1}
        borderColor={invalid ? "red.500" : "slate.300"}
        bg="white"
        _focus={{
          borderColor: "brand.500",
          bg: "white",
        }}
        {...rest}
      />
      {errorMessage ? <FormControl.ErrorMessage>{errorMessage}</FormControl.ErrorMessage> : null}
    </FormControl>
  );
}
