import { randomUUID } from "node:crypto";

import { expect, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";

export type E2EUser = {
  id: string;
  displayName: string;
  email: string;
  password: string;
};

/** Service-role client (bypasses RLS), for arranging and inspecting data. */
export function adminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}

/**
 * A confirmed user with a profile, so the /login form can resolve their
 * username to an email (resolveLoginEmail in features/auth/passwordActions.ts).
 */
export async function createE2EUser(): Promise<E2EUser> {
  const suffix = randomUUID().slice(0, 8);
  const user = {
    displayName: `e2e-${suffix}`,
    email: `e2e-${suffix}@example.test`,
    password: `pw-${randomUUID()}`,
  };

  const admin = adminClient();
  const { data, error } = await admin.auth.admin.createUser({
    email: user.email,
    password: user.password,
    email_confirm: true,
  });
  if (error) throw error;

  const { error: profileError } = await admin.from("profiles").upsert({
    id: data.user.id,
    display_name: user.displayName,
    login_email: user.email,
  });
  if (profileError) throw profileError;

  return { id: data.user.id, ...user };
}

/** Deleting the auth user cascades to their posts, saves and profile. */
export async function deleteE2EUser(user: E2EUser | undefined) {
  if (!user) return;
  await adminClient().auth.admin.deleteUser(user.id);
}

/** Signs in through the real /login form. */
export async function signIn(page: Page, user: E2EUser) {
  await page.goto("/login");
  await page.getByPlaceholder("Username or email").fill(user.displayName);
  await page.getByPlaceholder("Password").fill(user.password);
  // The page has a "Sign in" mode tab as well as the submit button, so
  // submit the form directly.
  await page.getByPlaceholder("Password").press("Enter");
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();
}
