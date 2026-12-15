import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const PROJECT_ROOT = process.cwd();

const TARGET_FILES = Object.freeze([
  "src/features/admin/components/AdminAuditTab.tsx",
  "src/features/admin/components/AdminSecurityTab.tsx",
  "src/features/dashboard-shell/components/HomeJourneyCard.tsx",
  "src/features/hydration/components/HydrationStatusCard.tsx",
  "src/features/dashboard-shell/components/DashboardQuickActionsCard.tsx",
  "src/features/notifications/components/NotificationsListCard.tsx",
]);

function read(relativePath: string): string {
  return fs.readFileSync(path.resolve(PROJECT_ROOT, relativePath), "utf8");
}

describe("dashboard wrapper card guard", () => {
  it("blocks reintroduction of direct Card/CardContent usage in wrapped dashboard areas", () => {
    const violations: string[] = [];

    for (const relativePath of TARGET_FILES) {
      const source = read(relativePath);
      const hasDirectCardImport =
        /import\s*\{[\s\S]*\bCard\b[\s\S]*\}\s*from\s*["']@mui\/material["'];/m.test(source) ||
        /import\s*\{[\s\S]*\bCardContent\b[\s\S]*\}\s*from\s*["']@mui\/material["'];/m.test(
          source
        );
      const hasCardJsx = /<Card\b/.test(source) || /<CardContent\b/.test(source);

      if (hasDirectCardImport || hasCardJsx) {
        violations.push(relativePath);
      }
    }

    expect(violations).toEqual([]);
  });
});
