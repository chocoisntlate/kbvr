import type { TestProject } from "vitest/node";

import { readSupabaseStatus, type SupabaseEnv } from "../supabaseStatus";

declare module "vitest" {
  export interface ProvidedContext {
    supabaseEnv: SupabaseEnv;
  }
}

/*
 * Reads the local stack's URL and keys once and hands them to every test
 * file (see setupEnv.ts).
 */
export default function setup(project: TestProject) {
  project.provide("supabaseEnv", readSupabaseStatus());
}
