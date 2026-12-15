import js from "@eslint/js";
import globals from "globals";
import tsParser from "@typescript-eslint/parser";
import tseslint from "@typescript-eslint/eslint-plugin";
import importPlugin from "eslint-plugin-import";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import fs from "node:fs";
import path from "node:path";

const FEATURES_ROOT = path.resolve(process.cwd(), "src/features");
const FEATURE_FOLDERS = fs.existsSync(FEATURES_ROOT)
  ? fs
      .readdirSync(FEATURES_ROOT, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort()
  : [];

const featureIsolationZones = FEATURE_FOLDERS.map((featureName) => ({
  target: `./src/features/${featureName}`,
  from: "./src/features",
  except: [`./${featureName}`],
  message: "Uma feature nao pode importar outra feature.",
}));

export default [
  {
    ignores: ["dist", "node_modules", "coverage", "test-results"],
  },
  js.configs.recommended,
  {
    files: ["**/*.{js,jsx,ts,tsx}"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        ...globals.browser,
        ...globals.node,
      },
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
    plugins: {
      react,
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
      import: importPlugin,
    },
    settings: {
      react: {
        version: "detect",
      },
      "import/resolver": {
        typescript: true,
      },
    },
    rules: {
      ...react.configs.recommended.rules,
      ...reactHooks.configs.recommended.rules,
      "import/no-restricted-paths": "off",
      "react/react-in-jsx-scope": "off",
      "react/jsx-uses-react": "off",
      "react/prop-types": "off",
      "react-refresh/only-export-components": "off",
      "react-hooks/set-state-in-effect": "off",
      "no-console": ["warn", { allow: ["warn", "error"] }],
    },
  },
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: "latest",
        sourceType: "module",
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
    plugins: {
      "@typescript-eslint": tseslint,
    },
    rules: {
      ...tseslint.configs.recommended.rules,
      "@typescript-eslint/ban-ts-comment": [
        "error",
        {
          "ts-ignore": true,
          "ts-expect-error": true,
          "ts-nocheck": true,
          "ts-check": true,
        },
      ],
      "@typescript-eslint/no-explicit-any": "error",
      "no-undef": "off",
      "@typescript-eslint/consistent-type-imports": [
        "error",
        {
          prefer: "type-imports",
        },
      ],
    },
  },
  {
    files: ["**/*.{test,spec}.{js,jsx,ts,tsx}", "src/test/**/*.{js,ts}"],
    languageOptions: {
      globals: {
        ...globals.vitest,
      },
    },
    rules: {
      "no-console": "off",
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/ban-ts-comment": "off",
    },
  },
  {
    files: ["src/app/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "@mui/material",
              importNames: [
                "Button",
                "TextField",
                "Card",
                "Dialog",
                "Snackbar",
                "Alert",
                "Container",
              ],
              message:
                "Use os wrappers oficiais de @/shared/components para garantir contrato do Design System.",
            },
          ],
          patterns: [
            {
              group: [
                "@mui/material/Button",
                "@mui/material/TextField",
                "@mui/material/Card",
                "@mui/material/Dialog",
                "@mui/material/Snackbar",
                "@mui/material/Alert",
                "@mui/material/Container",
              ],
              message:
                "Use os wrappers oficiais de @/shared/components para garantir contrato do Design System.",
            },
            {
              group: [
                "@/shared/ui/primitives",
                "@/shared/ui/primitives/*",
              ],
              message:
                "Use o contrato oficial de Design System em @/shared/components.",
            },
            {
              group: [
                "@/shared/ui/system",
                "@/shared/ui/system/*",
              ],
              message:
                "shared/ui/system e interno. Use a fachada oficial em @/shared/components.",
            },
            {
              group: ["@/services/domains/*"],
              message:
                "services/domains foi descontinuado. Use services/endpoints, services/adapters ou services por feature.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/features/**/*.{ts,tsx}"],
    rules: {
      "import/no-restricted-paths": [
        "error",
        {
          zones: [
            ...featureIsolationZones,
            {
              target: "./src/features",
              from: "./src/app",
              message:
                "Features nao devem depender da camada app. Mova contratos compartilhados para shared.",
            },
          ],
        },
      ],
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "@mui/material",
              importNames: [
                "Button",
                "TextField",
                "Card",
                "Dialog",
                "Snackbar",
                "Alert",
                "Container",
              ],
              message:
                "Use os wrappers oficiais de @/shared/components para garantir contrato do Design System.",
            },
          ],
          patterns: [
            {
              group: [
                "@mui/material/Button",
                "@mui/material/TextField",
                "@mui/material/Card",
                "@mui/material/Dialog",
                "@mui/material/Snackbar",
                "@mui/material/Alert",
                "@mui/material/Container",
              ],
              message:
                "Use os wrappers oficiais de @/shared/components para garantir contrato do Design System.",
            },
            {
              group: [
                "@/shared/ui/primitives",
                "@/shared/ui/primitives/*",
              ],
              message:
                "Use o contrato oficial de Design System em @/shared/components.",
            },
            {
              group: [
                "@/shared/ui/system",
                "@/shared/ui/system/*",
              ],
              message:
                "shared/ui/system e interno. Use a fachada oficial em @/shared/components.",
            },
            {
              group: ["@/app/*"],
              message:
                "Features nao devem importar app diretamente. Use shared para contratos e utilitarios globais.",
            },
            {
              group: ["@/services/domains/*"],
              message:
                "services/domains foi descontinuado. Use services/endpoints, services/adapters ou services por feature.",
            },
            {
              group: ["@/app/routes/routeManifest"],
              message:
                "Nao importe routeManifest fora da camada de roteamento. Use shared/navigation/routePreloader.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/shared/**/*.{ts,tsx}"],
    rules: {
      "import/no-restricted-paths": [
        "error",
        {
          zones: [
            {
              target: "./src/shared",
              from: "./src/features",
              message: "A camada shared nao deve importar modulos de features.",
            },
          ],
        },
      ],
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "@mui/material",
              importNames: [
                "Button",
                "TextField",
                "Card",
                "Dialog",
                "Snackbar",
                "Alert",
                "Container",
              ],
              message:
                "Use os wrappers oficiais de @/shared/components para garantir contrato do Design System.",
            },
          ],
          patterns: [
            {
              group: [
                "@mui/material/Button",
                "@mui/material/TextField",
                "@mui/material/Card",
                "@mui/material/Dialog",
                "@mui/material/Snackbar",
                "@mui/material/Alert",
                "@mui/material/Container",
              ],
              message:
                "Use os wrappers oficiais de @/shared/components para garantir contrato do Design System.",
            },
            {
              group: [
                "@/shared/ui/primitives",
                "@/shared/ui/primitives/*",
              ],
              message:
                "Use o contrato oficial de Design System em @/shared/components.",
            },
            {
              group: ["@/features/*"],
              message: "A camada shared nao deve importar modulos de features.",
            },
            {
              group: ["@/services/domains/*"],
              message:
                "services/domains foi descontinuado. Use services/endpoints e services/adapters.",
            },
            {
              group: ["@/app/routes/routeManifest"],
              message:
                "Nao importe routeManifest fora da camada de roteamento. Use shared/navigation/routePreloader.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/services/**/*.{ts,tsx}"],
    rules: {
      "import/no-restricted-paths": [
        "error",
        {
          zones: [
            {
              target: "./src/services",
              from: "./src/features",
              message: "A camada services nao deve depender de features.",
            },
          ],
        },
      ],
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "@mui/material",
              message:
                "Camada services nao pode depender de UI/MUI. Use contratos tipados e adapters.",
            },
            {
              name: "@mui/icons-material",
              message:
                "Camada services nao pode depender de icones/UI.",
            },
            {
              name: "@mui/lab",
              message:
                "Camada services nao pode depender de UI/MUI Lab.",
            },
          ],
          patterns: [
            {
              group: ["@/features/*"],
              message: "A camada services nao deve depender de features.",
            },
            {
              group: [
                "@/shared/ui/*",
                "@/components/*",
              ],
              message: "A camada services nao deve depender de UI.",
            },
            {
              group: ["@mui/material/*", "@mui/icons-material/*", "@mui/lab/*"],
              message:
                "Camada services nao pode depender de UI/MUI. Use contratos de dados.",
            },
            {
              group: ["@/services/domains/*"],
              message: "services/domains foi descontinuado.",
            },
            {
              group: ["@/app/routes/routeManifest"],
              message:
                "Nao importe routeManifest fora da camada de roteamento. Use shared/navigation/routePreloader.",
            },
          ],
        },
      ],
    },
  },
  {
    files: [
      "src/shared/components/index.ts",
      "src/shared/ui/mui/**/*.{ts,tsx}",
      "src/shared/ui/icons/**/*.{ts,tsx}",
      "src/shared/ui/primitives/**/*.{ts,tsx}",
      "src/shared/ui/system/index.ts",
      "src/shared/ui/system/ActionButton.tsx",
      "src/shared/ui/system/DataCard.tsx",
      "src/shared/ui/system/ErrorState.tsx",
      "src/shared/ui/system/FormDialog.tsx",
      "src/shared/ui/system/FormLayout.tsx",
      "src/shared/ui/system/InformativeMobileCard.tsx",
      "src/shared/ui/system/PageContainer.tsx",
      "src/shared/ui/system/SelectableMobileRowCard.tsx",
      "src/tests/integration/ui-system-components.test.tsx",
    ],
    rules: {
      "no-restricted-imports": "off",
    },
  },
  {
    files: ["src/tests/**/*.{ts,tsx}", "src/test/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/services/domains/*"],
              message: "services/domains foi descontinuado.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/**/*.{js,jsx,ts,tsx}"],
    ignores: [
      "src/app/routes/**/*.{js,jsx,ts,tsx}",
      "src/shared/ui/**/*.{js,jsx,ts,tsx}",
      "src/theme/**/*.{js,jsx,ts,tsx}",
      "src/types/global/mui.d.ts",
      "src/tests/**/*.{js,jsx,ts,tsx}",
      "src/test/**/*.{js,jsx,ts,tsx}",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@mui/*"],
              message:
                "Importacao @mui/* direta proibida fora do core do Design System (src/shared/ui e src/theme).",
            },
            {
              group: ["@/app/routes/routeManifest"],
              message:
                "routeManifest deve ficar restrito a src/app/routes. Use shared/navigation/routePreloader fora dessa camada.",
            },
          ],
        },
      ],
    },
  },
];
