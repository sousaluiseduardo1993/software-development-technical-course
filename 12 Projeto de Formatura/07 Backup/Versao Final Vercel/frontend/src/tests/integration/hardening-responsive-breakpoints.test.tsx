import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LoadingState, PageShell } from "@/shared/components";

const REQUIRED_WIDTHS = [320, 768, 1024, 1440] as const;

function installMatchMedia(width: number) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: (query: string) => {
      const maxMatch = query.match(/max-width:\s*(\d+)px/);
      const minMatch = query.match(/min-width:\s*(\d+)px/);
      const max = maxMatch ? Number(maxMatch[1]) : Number.POSITIVE_INFINITY;
      const min = minMatch ? Number(minMatch[1]) : Number.NEGATIVE_INFINITY;
      const matches = width <= max && width >= min;

      return {
        media: query,
        matches,
        onchange: null,
        addListener: () => undefined,
        removeListener: () => undefined,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        dispatchEvent: () => false,
      };
    },
  });
}

describe("hardening responsive breakpoints", () => {
  it.each(REQUIRED_WIDTHS)("renders core surfaces at %ipx", (width) => {
    installMatchMedia(width);

    render(
      <PageShell ariaLabel={`shell-${width}`} id={`shell-${width}`}>
        <LoadingState label={`loading-${width}`} />
      </PageShell>
    );

    expect(screen.getByLabelText(`shell-${width}`)).toBeInTheDocument();
    expect(screen.getByText(`loading-${width}`)).toBeInTheDocument();
  });
});
