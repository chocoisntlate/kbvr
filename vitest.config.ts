import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
    },
  },
  test: {
    environment: "node",
    include: ["**/*.test.ts"],
    // Integration tests need a local Supabase; run them with
    // `npm run test:integration` (vitest.integration.config.ts).
    exclude: ["node_modules/**", ".next/**", "**/*.integration.test.ts"],
    coverage: {
      provider: "v8",
      // The modules with unit tests (LO3 3.3). Server actions and React code
      // are covered by the integration and system suites instead.
      include: [
        "features/spec/diagramSchema.ts",
        "features/spec/layoutSchema.ts",
        "features/diagram/shortcut.ts",
        "features/diagram/layoutMatch.ts",
        "features/search/searchShortcuts.ts",
        "features/keyboard/description.ts",
        "features/account/validation.ts",
      ],
      reporter: ["text", "html", "json-summary"],
      // Write the report even while the pinned-bug tests fail on purpose.
      reportOnFailure: true,
      // LO3 3.2 adequacy target: at least 80% of branches in each module.
      thresholds: { perFile: true, branches: 80 },
    },
  },
});
