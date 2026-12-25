import { expect, test, type Page } from "@playwright/test";

import { makeDiagram } from "../test/builders";
import { importDiagram, importError, openSaveMenu } from "./support/editor";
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

async function openDiagramOf(page: Page, owner: E2EUser, name: string) {
  const { data, error } = await adminClient()
    .from("diagrams")
    .insert({ owner_id: owner.id, data: makeDiagram({ name }) })
    .select("id")
    .single();
  if (error) throw error;
  await signIn(page, me);
  await page.goto(`/editor?diagram=${data.id}`);
  // Save acts as signed out until the client has loaded the session.
  await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();
}

async function myDiagramNames() {
  const { data } = await adminClient()
    .from("diagrams")
    .select("name")
    .eq("owner_id", me.id);
  return data!.map((row) => row.name).sort();
}

test("duplicating someone else's diagram keeps my edits", async ({ page }) => {
  await openDiagramOf(page, other, "Theirs");
  await page.getByRole("button", { name: /^Show JSON/ }).click();
  const editor = page.locator("textarea");
  await editor.fill(JSON.stringify(makeDiagram({ name: "My edit" })));
  await editor.blur();

  await (await openSaveMenu(page)).click();
  await page.getByRole("button", { name: "Save as duplicate" }).click();
  await page.getByRole("button", { name: "Save", exact: true }).click();

  await expect.poll(myDiagramNames).toEqual(["My edit"]);
});

test("importing a file does not overwrite the open diagram", async ({
  page,
}) => {
  await openDiagramOf(page, me, "Mine");
  await importDiagram(page, {
    name: "imported.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(makeDiagram({ name: "Imported" }))),
  });
  await expect(page.getByText("Imported")).toBeVisible();

  await (await openSaveMenu(page)).click();
  await page.getByRole("button", { name: "Save", exact: true }).click();

  await expect.poll(myDiagramNames).toEqual(["Imported", "Mine"]);
});

test("hotkeys are off while the shortcut editor is open", async ({ page }) => {
  await openDiagramOf(page, me, "Mine");
  await page.getByRole("button", { name: /^Inspect Keys/ }).click();
  await page.getByRole("button", { name: "A 1", exact: true }).click();

  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Edit" }).click();
  await page.keyboard.press("i");
  await expect(dialog.getByRole("textbox", { name: "Tags" })).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("a diagram that can't be saved says why", async ({ page }) => {
  await signIn(page, me);
  await page.goto("/editor?new=1");
  await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();
  await (await openSaveMenu(page)).click();
  await page.getByRole("button", { name: "Save", exact: true }).click();

  await expect(importError(page, /shortcuts/)).toBeVisible();
  expect(await myDiagramNames()).toEqual([]);
});
