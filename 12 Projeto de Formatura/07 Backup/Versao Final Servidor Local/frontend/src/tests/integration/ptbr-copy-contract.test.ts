import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const PROJECT_ROOT = process.cwd();

const COPY_CRITICAL_FILES = [
  "src/features/auth/components/forms/LoginForm.tsx",
  "src/features/exports/pages/ExportPage.tsx",
  "src/features/account/pages/AccountPage.tsx",
  "src/features/dashboard-shell/components/HomeTipCard.tsx",
  "src/features/admin/pages/AdminPage.tsx",
];

const FORBIDDEN_TERMS = [
  /\bExportacao\b/u,
  /\bConfirmacao\b/u,
  /\bRotacao\b/u,
  /\bredefinicao\b/iu,
  /\binstrucoes\b/iu,
  /\bvalido\b/iu,
];

describe("critical PT-BR copy contract", () => {
  it("bloqueia regressões de termos sem acentuação em arquivos críticos de UI", () => {
    const violations: string[] = [];

    for (const relativePath of COPY_CRITICAL_FILES) {
      const source = fs.readFileSync(path.resolve(PROJECT_ROOT, relativePath), "utf8");

      for (const term of FORBIDDEN_TERMS) {
        if (term.test(source)) {
          violations.push(`${relativePath}: termo inválido encontrado -> ${term}`);
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it("mantém termos padronizados com acentuação onde o contrato exige", () => {
    const loginForm = fs.readFileSync(
      path.resolve(PROJECT_ROOT, "src/features/auth/components/forms/LoginForm.tsx"),
      "utf8"
    );
    const exportPage = fs.readFileSync(
      path.resolve(PROJECT_ROOT, "src/features/exports/pages/ExportPage.tsx"),
      "utf8"
    );
    const accountPage = fs.readFileSync(
      path.resolve(PROJECT_ROOT, "src/features/account/pages/AccountPage.tsx"),
      "utf8"
    );
    const homeTipCard = fs.readFileSync(
      path.resolve(PROJECT_ROOT, "src/features/dashboard-shell/components/HomeTipCard.tsx"),
      "utf8"
    );

    expect(loginForm).toContain("válido");
    expect(loginForm).toContain("redefinição");
    expect(loginForm).toContain("instruções");
    expect(exportPage).toContain("Exportação");
    expect(accountPage).toContain("Confirmação");
    expect(homeTipCard).toContain("Rotação diária");
  });
});
