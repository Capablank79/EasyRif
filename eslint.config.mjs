import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Límites arquitectónicos entre capas:
  // - platform/ no importa desde modules/
  // - app/ no importa directamente platform/db/* (debe delegar en modules/)
  {
    files: ["src/platform/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/modules", "@/modules/*", "**/modules/**"],
              message:
                "platform/ no puede importar desde modules/ (usa lib/ o inyección de dependencias).",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/app/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "warn",
        {
          patterns: [
            {
              group: ["@/platform/db", "@/platform/db/*", "**/platform/db/**"],
              message:
                "app/ no debería importar directamente desde platform/db/*; usa funciones públicas de modules/.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/app/panel/page.tsx"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/platform/db", "@/platform/db/*", "**/platform/db/**"],
              message:
                "app/ no puede importar directamente desde platform/db/*; usa funciones públicas de modules/.",
            },
          ],
        },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
