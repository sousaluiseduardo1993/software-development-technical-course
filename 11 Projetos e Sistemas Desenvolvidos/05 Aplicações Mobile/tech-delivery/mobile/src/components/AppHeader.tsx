import { HStack, Text, VStack } from "native-base";
import type { ReactNode } from "react";

type AppHeaderProps = {
  title: string;
  subtitle?: string;
  rightContent?: ReactNode;
};

export function AppHeader({ title, subtitle, rightContent }: AppHeaderProps) {
  return (
    <HStack
      alignItems="center"
      justifyContent="space-between"
      mb={4}
      pt={2}
      w="100%"
      maxW="100%"
      space={3}
    >
      <VStack flex={1}>
        <Text color="slate.800" fontSize="2xl" fontWeight="bold" numberOfLines={2}>
          {title}
        </Text>
        {subtitle ? (
          <Text color="slate.500" fontSize="sm" numberOfLines={2}>
            {subtitle}
          </Text>
        ) : null}
      </VStack>
      {rightContent ? <VStack maxW="45%">{rightContent}</VStack> : null}
    </HStack>
  );
}
