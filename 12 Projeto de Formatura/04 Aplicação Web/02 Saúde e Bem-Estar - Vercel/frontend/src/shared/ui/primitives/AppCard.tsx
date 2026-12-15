import type { JSX } from "react";
import { DataCard } from "@/shared/ui/system/DataCard";
import type { DataCardProps } from "@/shared/ui/system/DataCard";

export type AppCardProps = DataCardProps;

export function AppCard(props: AppCardProps): JSX.Element {
  return <DataCard {...props} />;
}

