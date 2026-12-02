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
      include: ["features/**/*.ts", "utils/**/*.ts", "lib/**/*.ts"],
    },
  },
});
