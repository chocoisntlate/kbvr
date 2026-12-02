import { execFileSync } from "node:child_process";

export type SupabaseEnv = {
  url: string;
  publishableKey: string;
  serviceRoleKey: string;
};

/*
 * Reads the local stack's URL and keys from the Supabase CLI. Shared by the
 * integration tests (test/integration/globalSetup.ts) and the system tests
 * (playwright.config.ts). Fails fast when the stack is not running, rather
 * than letting each test time out.
 */
export function readSupabaseStatus(): SupabaseEnv {
  let status: Record<string, string>;
  try {
    const out = execFileSync("npx", ["supabase", "status", "-o", "json"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
    status = JSON.parse(out.slice(out.indexOf("{")));
  } catch (err) {
    throw new Error(
      "Local Supabase is not running. Start Docker, then run `npx supabase start`.\n" +
        String(err),
    );
  }

  const env: SupabaseEnv = {
    url: status.API_URL,
    publishableKey: status.PUBLISHABLE_KEY ?? status.ANON_KEY,
    serviceRoleKey: status.SERVICE_ROLE_KEY ?? status.SECRET_KEY,
  };
  if (!env.url || !env.publishableKey || !env.serviceRoleKey) {
    throw new Error(
      `Unexpected \`supabase status\` output, missing URL or keys: ${Object.keys(status).join(", ")}`,
    );
  }
  return env;
}

/** The env vars the app's Supabase helpers (utils/supabase/*) read. */
export function appEnvFor(env: SupabaseEnv): Record<string, string> {
  return {
    NEXT_PUBLIC_SUPABASE_URL: env.url,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY: env.publishableKey,
    SUPABASE_SERVICE_ROLE_KEY: env.serviceRoleKey,
  };
}
