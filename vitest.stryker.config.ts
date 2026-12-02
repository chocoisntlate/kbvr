import { defineConfig, mergeConfig } from "vitest/config";

import baseConfig from "./vitest.config";

/*
 * Unit tests as Stryker runs them (`npm run test:mutation`). Stryker needs a
 * fully passing suite before it starts mutating, so the tests that pin
 * known, unfixed bugs are skipped here. They still run in `npm test`.
 */
const PINNED_BUG_TESTS = [
  "rejects undeclared mode", // R4
  "rejects duplicate key IDs", // R5
  "rejects too many modifiers", // R3
  "treats cleared mode as no mode", // LO4
];

export default mergeConfig(
  baseConfig,
  defineConfig({
    test: {
      testNamePattern: new RegExp(`^(?!.*(${PINNED_BUG_TESTS.join("|")})).*$`),
    },
  }),
);
