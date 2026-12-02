import path from "node:path";
import { defineConfig } from "vitest/config";

// Integration tests run against a local Supabase (`npx supabase start`).
export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
    },
  },
  test: {
    environment: "node",
    include: ["**/*.integration.test.ts"],
    exclude: ["node_modules/**", ".next/**"],
    globalSetup: ["test/integration/globalSetup.ts"],
    setupFiles: ["test/integration/setupEnv.ts"],
    // Files share one database; run them one at a time.
    fileParallelism: false,
    testTimeout: 30_000,
    hookTimeout: 60_000,
  },
});
