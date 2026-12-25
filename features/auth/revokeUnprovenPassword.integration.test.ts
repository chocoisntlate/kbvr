import { randomUUID } from "node:crypto";

import { createClient } from "@supabase/supabase-js";
import { afterEach, beforeEach, expect, it } from "vitest";

import { adminClient } from "@/test/integration/supabase";

import { revokeUnprovenPassword } from "./revokeUnprovenPassword";

const newClient = () =>
  createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );

let id: string;
let email: string;

beforeEach(async () => {
  email = `proof-${randomUUID()}@example.test`;
  const { data, error } = await adminClient().auth.admin.createUser({
    email,
    password: "squatter-password",
    email_confirm: true,
  });
  if (error) throw error;
  id = data.user.id;
});

afterEach(async () => {
  await adminClient().auth.admin.deleteUser(id);
});

/** Signs in the way only the owner of the mailbox can. */
async function signInByEmailLink() {
  const { data, error } = await adminClient().auth.admin.generateLink({
    type: "magiclink",
    email,
  });
  if (error) throw error;
  const client = newClient();
  const { error: verifyError } = await client.auth.verifyOtp({
    type: "magiclink",
    token_hash: data.properties.hashed_token,
  });
  if (verifyError) throw verifyError;
  return client;
}

const signInWith = async (password: string) => {
  const client = newClient();
  const { error } = await client.auth.signInWithPassword({ email, password });
  return { client, error };
};

it("locks out whoever set the password before the email was proven", async () => {
  const squatter = await signInWith("squatter-password");
  expect(squatter.error).toBeNull();

  const owner = await signInByEmailLink();
  await revokeUnprovenPassword(owner);

  expect((await signInWith("squatter-password")).error).not.toBeNull();
  expect((await squatter.client.auth.refreshSession()).error).not.toBeNull();
  expect((await owner.auth.refreshSession()).error).toBeNull();
});

it("leaves a password set after the proof alone", async () => {
  const owner = await signInByEmailLink();
  await revokeUnprovenPassword(owner);
  const { error } = await owner.auth.updateUser({ password: "owner-password" });
  expect(error).toBeNull();

  await revokeUnprovenPassword(await signInByEmailLink());
  expect((await signInWith("owner-password")).error).toBeNull();
});
