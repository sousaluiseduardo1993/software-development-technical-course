import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const PROJECT_ROOT = process.cwd();

describe("HydrationPage layout contract", () => {
  it("keeps centered responsive envelopes with inline hydration content only", () => {
    const source = fs.readFileSync(
      path.resolve(PROJECT_ROOT, "src/features/hydration/pages/HydrationPage.tsx"),
      "utf8"
    );

    expect(source).toContain("const HydrationPageContent = styled(AppBox)");
    expect(source).toContain("const HydrationCardShell = styled(AppBox)");
    expect(source).toContain("paddingInline: theme.spacing(2)");
    expect(source).toContain('marginInline: "auto"');
    expect(source).toContain('justifyContent: "center"');
    expect(source).toContain('alignItems: "flex-start"');
    expect(source).toContain('data-testid="hydration-page-content"');
    expect(source).toContain('data-testid="hydration-card-shell"');
    expect(source).toContain("<HydrationStatusCard");
    expect(source).not.toContain("<AppLoading");
    expect(source).not.toContain("<AppError");
    expect(source).not.toContain("<AppEmpty");
    expect(source).not.toContain("<AppSuccess");
  });
});
