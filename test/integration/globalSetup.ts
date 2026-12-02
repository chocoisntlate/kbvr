import { execFileSync } from "node:child_process";

import type { TestProject } from "vitest/node";

export type SupabaseEnv = {
  url: string;
  publishableKey: string;
  serviceRoleKey: string;
};

declare module "vitest" {
  export interface ProvidedContext {
    supabaseEnv: SupabaseEnv;
  }
}

/*
 * Reads the local stack's URL and keys from the Supabase CLI once, and hands
 * them to every test file (see setupEnv.ts). Fails fast when the stack is
 * not running, rather than letting each test time out.
 */
export default function setup(project: TestProject) {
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

  project.provide("supabaseEnv", env);
}
