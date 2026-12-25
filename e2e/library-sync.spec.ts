import { randomUUID } from "node:crypto";

import { expect, test, type Page } from "@playwright/test";

import { makeDiagram } from "../test/builders";
import {
  adminClient,
  createE2EUser,
  deleteE2EUser,
  signIn,
  type E2EUser,
} from "./support/users";

let me: E2EUser;
let other: E2EUser;

test.beforeEach(async () => {
  [me, other] = await Promise.all([createE2EUser(), createE2EUser()]);
});

test.afterEach(async () => {
  await Promise.all([deleteE2EUser(me), deleteE2EUser(other)]);
});

async function publish(name: string) {
  const { error } = await adminClient()
    .from("diagrams")
    .insert({ owner_id: other.id, data: makeDiagram({ name }) });
  if (error) throw error;
}

const saveButtons = (page: Page) =>
  page.getByRole("button", { name: /^Saved?$/ });

test("browse and library follow each other", async ({ page }) => {
  const name = `Sync ${randomUUID().slice(0, 8)}`;
  const heading = (n: string) => page.getByRole("heading", { name: n });
  await publish(`${name} one`);
  await signIn(page, me);

  await page.goto(`/browse?type=diagram&q=${encodeURIComponent(name)}`);
  await expect(heading(`${name} one`)).toBeVisible();

  // Refresh picks up a new post.
  await publish(`${name} two`);
  await page.getByRole("button", { name: "Refresh" }).click();
  await expect(heading(`${name} two`)).toBeVisible();

  // Visit the library first, so an old copy of it could be reused.
  const library = page.getByRole("link", { name: "My Library" });
  await library.click();
  await expect(page.getByText(/No diagrams yet/)).toBeVisible();
  await page.goBack();

  await saveButtons(page).first().click();
  await expect(saveButtons(page).first()).toHaveText("Saved");
  await library.click();
  await expect(heading(name)).toHaveCount(1);

  await page.getByRole("button", { name: "Remove" }).click();
  await expect(heading(name)).toHaveCount(0);
  await page.goBack();
  await expect(saveButtons(page).first()).toHaveText("Save");
});

test("a failed library action says so", async ({ page }) => {
  const { error } = await adminClient()
    .from("diagrams")
    .insert({ owner_id: me.id, data: makeDiagram({ name: "Mine" }) });
  if (error) throw error;
  await signIn(page, me);
  await page.goto("/library");

  await page.route("**/library**", (route) =>
    route.request().method() === "POST" ? route.abort() : route.continue(),
  );
  await page.getByRole("button", { name: "Make private" }).click();
  await expect(page.getByText(/That didn't work/)).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Make private" }),
  ).toBeEnabled();
});
