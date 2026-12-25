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

test("sign-up signs you in straight away", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Create account" }).first().click();
  await page.getByPlaceholder("Email", { exact: true }).fill(email);
  await page.getByPlaceholder("Username").fill(username);
  await page.getByPlaceholder("Password").fill(`pw-${suffix}`);
  await page.getByPlaceholder("Password").press("Enter");

  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();
  await expect(page.getByRole("link", { name: username })).toBeVisible();
});
