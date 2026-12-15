import { composeClassName } from "@/shared/ui/system/contracts";
import { PageShell } from "@/shared/ui/system/PageShell";
import type { PageShellProps } from "@/shared/ui/system/PageShell";

export type PageLayoutProps = Omit<PageShellProps, "className"> & {
  className?: string;
};

export function PageLayout({
  layout = "default",
  density = "standard",
  surface = "default",
  className = "",
  ...props
}: PageLayoutProps) {
  return (
    <PageShell
      layout={layout}
      density={density}
      surface={surface}
      data-app-layout={layout}
      className={composeClassName("app-page-layout", className)}
      {...props}
    />
  );
}

