import { Button as NBButton, Spinner } from "native-base";
import type { IButtonProps } from "native-base";

type ButtonIntent = "primary" | "secondary" | "ghost";

type ButtonProps = IButtonProps & {
  title?: string;
  isBusy?: boolean;
  intent?: ButtonIntent;
};

const intentVariantMap: Record<ButtonIntent, string> = {
  primary: "primary",
  secondary: "secondary",
  ghost: "ghost",
};

export function Button({
  children,
  title,
  isBusy,
  isDisabled,
  intent,
  variant,
  _text,
  ...rest
}: ButtonProps) {
  const content = title ?? children;
  const resolvedVariant = intent ? intentVariantMap[intent] : variant;
  const spinnerColor = resolvedVariant === "primary" ? "text.inverse" : "primary.600";

  return (
    <NBButton
      h={12}
      minH={12}
      w="100%"
      maxW="100%"
      isDisabled={isDisabled || isBusy}
      variant={resolvedVariant}
      _text={{
        textAlign: "center",
        ..._text,
      }}
      {...rest}
    >
      {isBusy ? <Spinner color={spinnerColor} size="sm" /> : content}
    </NBButton>
  );
}
