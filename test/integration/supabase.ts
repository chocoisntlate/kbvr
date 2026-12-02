import { randomUUID } from "node:crypto";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { makeDiagram, makeLayout } from "@/test/builders";
import { createAdminClient } from "@/utils/supabase/admin";
import { createPublicClient } from "@/utils/supabase/public";
import type { ServerAuthContext } from "@/utils/supabase/server";

export type TestUser = {
  id: string;
  email: string;
  client: SupabaseClient;
};

export type SeededPosts = {
  publicId: string;
  privateId: string;
};

/** Service-role client: bypasses RLS. Only for arranging and inspecting data. */
export const adminClient = () => createAdminClient();

/** Signed-out visitor: runs as the `anon` role. */
export const anonClient = () => createPublicClient();

/** Creates a confirmed user and returns a client signed in as them. */
export async function createTestUser(label: string): Promise<TestUser> {
  const email = `${label}-${randomUUID()}@example.test`;
  const password = `pw-${randomUUID()}`;

  const { data, error } = await adminClient().auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (error) throw error;

  const client = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const { error: signInError } = await client.auth.signInWithPassword({
    email,
    password,
  });
  if (signInError) throw signInError;

  return { id: data.user.id, email, client };
}

/** Deleting the auth user cascades to their posts, saves and profile. */
export async function deleteTestUser(user: TestUser | undefined) {
  if (!user) return;
  await adminClient().auth.admin.deleteUser(user.id);
}

/** What the mocked getServerAuthContext() returns when acting as `user`. */
export function authContextFor(user: TestUser): ServerAuthContext {
  return {
    supabase: user.client,
    user: { id: user.id, email: user.email, fullName: null },
  };
}

async function seed(
  table: "diagrams" | "layouts",
  owner: TestUser,
  makeData: (name: string) => unknown,
): Promise<SeededPosts> {
  const { data, error } = await adminClient()
    .from(table)
    .insert([
      { owner_id: owner.id, data: makeData("Public"), is_public: true },
      { owner_id: owner.id, data: makeData("Private"), is_public: false },
    ])
    .select("id, is_public");
  if (error) throw error;

  return {
    publicId: data.find((row) => row.is_public)!.id,
    privateId: data.find((row) => !row.is_public)!.id,
  };
}

/** One public and one private diagram owned by `owner`. */
export const seedDiagrams = (owner: TestUser) =>
  seed("diagrams", owner, (name) => makeDiagram({ name }));

/** One public and one private layout owned by `owner`. */
export const seedLayouts = (owner: TestUser) =>
  seed("layouts", owner, (name) => ({ ...makeLayout(), name }));
