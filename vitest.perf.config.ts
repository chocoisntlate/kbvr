import path from "node:path";
import { defineConfig } from "vitest/config";

// P1 benchmark only (`npm run bench`). Kept out of `npm test` because
// timings are only meaningful on a quiet machine.
export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
    },
  },
  test: {
    environment: "node",
    include: ["**/*.perf.ts"],
    exclude: ["node_modules/**", ".next/**"],
    // One file at a time, so nothing else competes for the CPU.
    fileParallelism: false,
    testTimeout: 120_000,
    // Show the results table even though the test passes.
    silent: false,
  },
});
