import { Box, Text } from "native-base";

type EmptyStateProps = {
  title: string;
  subtitle?: string;
};

export function EmptyState({ title, subtitle }: EmptyStateProps) {
  return (
    <Box
      py={10}
      px={5}
      borderRadius="xl"
      shadow={1}
      bg="white"
      alignItems="center"
      w="100%"
      maxW="100%"
    >
      <Text fontSize="md" fontWeight="bold" color="slate.700">
        {title}
      </Text>
      {subtitle ? (
        <Text mt={1} textAlign="center" color="slate.500" fontSize="sm">
          {subtitle}
        </Text>
      ) : null}
    </Box>
  );
}
