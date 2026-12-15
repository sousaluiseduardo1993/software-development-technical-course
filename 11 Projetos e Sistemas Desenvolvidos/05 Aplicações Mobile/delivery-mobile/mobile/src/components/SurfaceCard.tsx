import { Box } from "native-base";
import type { IBoxProps } from "native-base";
import type { ReactNode } from "react";

type SurfaceCardProps = IBoxProps & {
  children: ReactNode;
};

export function SurfaceCard({ children, ...rest }: SurfaceCardProps) {
  return (
    <Box
      bg="surface.default"
      borderRadius="xl"
      borderWidth={1}
      borderColor="border.default"
      shadow={2}
      p={4}
      w="100%"
      maxW="100%"
      {...rest}
    >
      {children}
    </Box>
  );
}
