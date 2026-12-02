import { defineConfig, devices } from "@playwright/test";

import { LIGHTHOUSE_PORT, PORT } from "./e2e/support/constants";
import { appEnvFor, readSupabaseStatus } from "./test/supabaseStatus";

const baseURL = `http://127.0.0.1:${PORT}`;

// System tests (S1, S3, L1, Q1). They need the local Supabase stack:
// `npx supabase start`.
const supabaseEnv = readSupabaseStatus();
// The test process reads the same keys to create and remove its test user.
Object.assign(process.env, appEnvFor(supabaseEnv));

export default defineConfig({
  testDir: "e2e",
  testMatch: "**/*.spec.ts",
  workers: 1,
  retries: 0,
  timeout: 60_000,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        // The editor's button bar and JSON editor are `hidden lg:*`, so the
        // import, export and save menus only exist at 1024px and up.
        viewport: { width: 1280, height: 800 },
        launchOptions: {
          // Lets Lighthouse attach to the same browser (accessibility.spec.ts).
          args: [`--remote-debugging-port=${LIGHTHOUSE_PORT}`],
        },
      },
    },
  ],
  webServer: {
    // A production build on its own port, so it never clashes with your own
    // `npm run dev`, and Lighthouse scores the real build.
    command: `npm run build && npx next start -p ${PORT}`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 240_000,
    env: appEnvFor(supabaseEnv),
  },
});
