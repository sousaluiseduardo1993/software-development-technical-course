import { Box, HStack, Text } from "native-base";
import type { ReactNode } from "react";

type SectionProps = {
  title: string;
  rightContent?: ReactNode;
  children: ReactNode;
};

export function Section({ title, rightContent, children }: SectionProps) {
  return (
    <Box mb={6} w="100%" maxW="100%">
      <HStack alignItems="center" justifyContent="space-between" mb={4}>
        <Text fontSize="lg" fontWeight="bold" color="text.primary">
          {title}
        </Text>
        {rightContent}
      </HStack>
      {children}
    </Box>
  );
}
