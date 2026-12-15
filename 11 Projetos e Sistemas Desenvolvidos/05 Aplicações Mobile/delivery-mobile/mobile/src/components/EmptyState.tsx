import { Text } from "native-base";
import { SurfaceCard } from "./SurfaceCard";

type EmptyStateProps = {
  title: string;
  subtitle?: string;
};

export function EmptyState({ title, subtitle }: EmptyStateProps) {
  return (
    <SurfaceCard
      py={10}
      px={5}
      alignItems="center"
      w="100%"
      maxW="100%"
    >
      <Text fontSize="md" fontWeight="bold" color="text.primary">
        {title}
      </Text>
      {subtitle ? (
        <Text mt={2} textAlign="center" color="text.secondary" fontSize="sm">
          {subtitle}
        </Text>
      ) : null}
    </SurfaceCard>
  );
}
