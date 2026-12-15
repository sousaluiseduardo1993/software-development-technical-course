import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const PROJECT_ROOT = process.cwd();

describe("AdminPage lazy loading contract", () => {
  it("mantém carregamento sob demanda das tabs administrativas pesadas", () => {
    const source = fs.readFileSync(
      path.resolve(PROJECT_ROOT, "src/features/admin/pages/AdminPage.tsx"),
      "utf8"
    );

    expect(source).toContain("lazy(() =>");
    expect(source).toContain("Suspense");
    expect(source).toContain("LoadingState");
    expect(source).toContain('import("@/features/admin/components/AdminOverviewTab")');
    expect(source).toContain('import("@/features/admin/components/AdminUsersTab")');
    expect(source).toContain('import("@/features/admin/components/AdminSecurityTab")');
    expect(source).toContain('import("@/features/admin/components/AdminBillingTab")');
    expect(source).toContain('import("@/features/admin/components/AdminAuditTab")');
  });
});
