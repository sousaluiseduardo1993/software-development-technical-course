import type { ReactNode } from "react";
import { AppBox } from "@/shared/components";

type EntityListRootProps = {
  id: string;
  variant?: "default" | "mini";
  className?: string;
  ariaLive?: "off" | "polite" | "assertive";
  ariaBusy?: boolean | "true" | "false";
  children?: ReactNode;
};

function toAriaBusyValue(value: EntityListRootProps["ariaBusy"]): "true" | "false" | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value === "string") return value;
  return value ? "true" : "false";
}

export function EntityListRoot({
  id,
  variant = "default",
  className = "",
  ariaLive,
  ariaBusy,
  children,
}: EntityListRootProps) {
  const isMini = variant === "mini";

  return (
    <AppBox
      id={id}
      component="ul"
      className={["dashboard-list-root", isMini ? "dashboard-list-root--mini" : "", className]
        .filter(Boolean)
        .join(" ")}
      aria-live={ariaLive}
      aria-busy={toAriaBusyValue(ariaBusy)}
    >
      {children}
    </AppBox>
  );
}
