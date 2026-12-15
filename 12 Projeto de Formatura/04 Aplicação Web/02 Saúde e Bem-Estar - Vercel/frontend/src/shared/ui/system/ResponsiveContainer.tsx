import { PageContainer } from "@/shared/ui/system/PageContainer";
import type { PageContainerProps } from "@/shared/ui/system/PageContainer";

export type ResponsiveContainerProps = PageContainerProps;

export function ResponsiveContainer(props: ResponsiveContainerProps) {
  return <PageContainer {...props} />;
}
