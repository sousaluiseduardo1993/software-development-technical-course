import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const PROJECT_ROOT = process.cwd();

const TARGET_FILES = Object.freeze([
  "src/shared/ui/public/PublicShell.tsx",
  "src/features/marketing/pages/LandingPage.tsx",
  "src/features/admin/components/AdminUsersTab.tsx",
  "src/features/admin/components/AdminAuditTab.tsx",
  "src/features/account/pages/AccountPage.tsx",
  "src/features/auth/pages/LoginPage.tsx",
  "src/features/auth/pages/RegisterPage.tsx",
  "src/features/auth/pages/ResetPasswordPage.tsx",
  "src/features/auth/pages/ConfirmEmailPage.tsx",
]);

const TOKEN_PATTERNS = Object.freeze({
  boxShadow: /\bboxShadow\s*:/g,
  borderRadius: /\bborderRadius\s*:/g,
  backgroundImage: /\bbackgroundImage\s*:/g,
  outline: /\boutline\s*:/g,
  outlineOffset: /\boutlineOffset\s*:/g,
});

const MAX_ALLOWED_TOKENS_BY_FILE = Object.freeze({
  "src/shared/ui/public/PublicShell.tsx": Object.freeze({
    boxShadow: 3,
    borderRadius: 5,
    backgroundImage: 1,
    outline: 0,
    outlineOffset: 0,
  }),
  "src/features/auth/pages/LoginPage.tsx": Object.freeze({
    boxShadow: 0,
    borderRadius: 0,
    backgroundImage: 0,
    outline: 0,
    outlineOffset: 0,
  }),
  "src/features/auth/pages/RegisterPage.tsx": Object.freeze({
    boxShadow: 0,
    borderRadius: 0,
    backgroundImage: 0,
    outline: 0,
    outlineOffset: 0,
  }),
  "src/features/auth/pages/ResetPasswordPage.tsx": Object.freeze({
    boxShadow: 0,
    borderRadius: 0,
    backgroundImage: 0,
    outline: 0,
    outlineOffset: 0,
  }),
  "src/features/auth/pages/ConfirmEmailPage.tsx": Object.freeze({
    boxShadow: 0,
    borderRadius: 0,
    backgroundImage: 0,
    outline: 0,
    outlineOffset: 0,
  }),
  "src/features/marketing/pages/LandingPage.tsx": Object.freeze({
    boxShadow: 9,
    borderRadius: 8,
    backgroundImage: 4,
    outline: 0,
    outlineOffset: 0,
  }),
  "src/features/admin/components/AdminUsersTab.tsx": Object.freeze({
    boxShadow: 0,
    borderRadius: 0,
    backgroundImage: 0,
    outline: 0,
    outlineOffset: 0,
  }),
  "src/features/admin/components/AdminAuditTab.tsx": Object.freeze({
    boxShadow: 0,
    borderRadius: 0,
    backgroundImage: 0,
    outline: 0,
    outlineOffset: 0,
  }),
  "src/features/account/pages/AccountPage.tsx": Object.freeze({
    boxShadow: 0,
    borderRadius: 0,
    backgroundImage: 0,
    outline: 0,
    outlineOffset: 0,
  }),
}) satisfies Readonly<Record<string, Readonly<Record<keyof typeof TOKEN_PATTERNS, number>>>>;

const REQUIRED_PUBLIC_HELPERS = Object.freeze([
  "getPublicShellRootSx",
  "getPublicHeaderSx",
  "getPublicBrandLinkSx",
  "getPublicNavButtonSx",
  "getPublicMobileToggleSx",
  "getPublicDrawerPaperSx",
  "getPublicFooterSx",
]);

function countMatches(source: string, regex: RegExp): number {
  regex.lastIndex = 0;
  const matches = source.match(regex);
  return Array.isArray(matches) ? matches.length : 0;
}

describe("ui system exceptions guard", () => {
  it("keeps public core screens inside tokenized contracts with explicit allowances", () => {
    const violations: Array<{
      file: string;
      token: string;
      actual: number;
      allowed: number;
    }> = [];

    for (const relativePath of TARGET_FILES) {
      const absolutePath = path.resolve(PROJECT_ROOT, relativePath);
      const source = fs.readFileSync(absolutePath, "utf8");
      const limits = (
        MAX_ALLOWED_TOKENS_BY_FILE as Readonly<
          Record<string, Readonly<Record<keyof typeof TOKEN_PATTERNS, number>>>
        >
      )[relativePath];

      for (const [tokenName, regex] of Object.entries(TOKEN_PATTERNS) as Array<
        [keyof typeof TOKEN_PATTERNS, RegExp]
      >) {
        const actualCount = countMatches(source, regex);
        const maxAllowed = limits?.[tokenName] ?? 0;

        if (actualCount > maxAllowed) {
          violations.push({
            file: relativePath,
            token: tokenName,
            actual: actualCount,
            allowed: maxAllowed,
          });
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it("enforces helper-based composition in PublicShell", () => {
    const source = fs.readFileSync(
      path.resolve(PROJECT_ROOT, "src/shared/ui/public/PublicShell.tsx"),
      "utf8"
    );

    for (const helperName of REQUIRED_PUBLIC_HELPERS) {
      expect(
        source.includes(helperName),
        `PublicShell deve consumir helper tokenizado: ${helperName}`
      ).toBe(true);
    }
  });
});
