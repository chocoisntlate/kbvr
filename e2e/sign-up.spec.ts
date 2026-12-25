import { randomUUID } from "node:crypto";

import { expect, test } from "@playwright/test";

import { adminClient } from "./support/users";

const suffix = randomUUID().slice(0, 8);
const username = `e2e-${suffix}`;
const email = `${username}@example.test`;

async function findProfile() {
  const { data } = await adminClient()
    .from("profiles")
    .select("id")
    .eq("display_name", username)
    .maybeSingle();
  return data;
}

test.afterAll(async () => {
  const profile = await findProfile();
  if (profile) await adminClient().auth.admin.deleteUser(profile.id);
});

test("sign-up waits for the email to be confirmed", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Create account" }).first().click();
  await page.getByPlaceholder("Email", { exact: true }).fill(email);
  await page.getByPlaceholder("Username").fill(username);
  await page.getByPlaceholder("Password").fill(`pw-${suffix}`);
  await page.getByPlaceholder("Password").press("Enter");
  await expect(page.getByText(/Check your email/)).toBeVisible();

  const profile = await findProfile();
  const { data } = await adminClient().auth.admin.getUserById(profile!.id);
  expect(data.user!.email_confirmed_at).toBeFalsy();

  // Not signed in yet, and the password alone is not enough.
  await page.getByPlaceholder("Password").fill(`pw-${suffix}`);
  await page.getByPlaceholder("Password").press("Enter");
  await expect(page.getByText("Incorrect username or password.")).toBeVisible();
});
