import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const PROJECT_ROOT = process.cwd();

const HOOK_FACADE_CONTRACTS = [
  {
    file: "src/features/account/hooks/useAccountPageController.ts",
    expected: 'export { useAccountPageController } from "@/features/account/controllers/useAccountPageController.core";',
  },
  {
    file: "src/features/admin/hooks/useAdminPanel.ts",
    expected: 'export { useAdminPanel } from "@/features/admin/controllers/useAdminPanel.core";',
  },
  {
    file: "src/features/agenda/hooks/useAgendaPageController.ts",
    expected: 'export { useAgendaPageController } from "@/features/agenda/controllers/useAgendaPageController.core";',
  },
  {
    file: "src/features/habits/hooks/useHabitsPageController.ts",
    expected: 'export { useHabitsPageController } from "@/features/habits/controllers/useHabitsPageController.core";',
  },
  {
    file: "src/features/meals/hooks/useMealsPageController.ts",
    expected: 'export { useMealsPageController } from "@/features/meals/controllers/useMealsPageController.core";',
  },
  {
    file: "src/features/workouts/hooks/useWorkoutsPageController.ts",
    expected: 'export { useWorkoutsPageController } from "@/features/workouts/controllers/useWorkoutsPageController.core";',
  },
];

describe("hook refactor public contract", () => {
  it("keeps hooks as stable facades with the same public names", () => {
    for (const contract of HOOK_FACADE_CONTRACTS) {
      const source = fs.readFileSync(path.resolve(PROJECT_ROOT, contract.file), "utf8");
      expect(source.trim()).toContain(contract.expected);
    }
  });
});

