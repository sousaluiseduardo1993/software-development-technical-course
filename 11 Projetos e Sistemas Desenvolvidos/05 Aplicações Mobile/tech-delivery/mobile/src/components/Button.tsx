import { Button as NBButton, Spinner } from "native-base";
import type { IButtonProps } from "native-base";

type ButtonProps = IButtonProps & {
  title?: string;
  isBusy?: boolean;
};

export function Button({ children, title, isBusy, isDisabled, ...rest }: ButtonProps) {
  const content = title ?? children;

  return (
    <NBButton
      h={12}
      minH={12}
      borderRadius="lg"
      justifyContent="center"
      alignItems="center"
      w="100%"
      maxW="100%"
      isDisabled={isDisabled || isBusy}
      _text={{
        fontSize: "md",
        fontWeight: "bold",
        textAlign: "center",
        color: "white",
      }}
      {...rest}
    >
      {isBusy ? <Spinner color="white" size="sm" /> : content}
    </NBButton>
  );
}
