import { randomUUID } from "node:crypto";

import { expect, test, type Page, type Route } from "@playwright/test";

import { openSaveMenu } from "./support/editor";
import {
  adminClient,
  createE2EUser,
  deleteE2EUser,
  signIn,
  type E2EUser,
} from "./support/users";

let user: E2EUser;

test.beforeAll(async () => {
  user = await createE2EUser();
});

test.afterAll(async () => {
  await deleteE2EUser(user);
});

/** Fails Next server-action calls (POSTs with a Next-Action header). */
async function failServerActions(route: Route) {
  const request = route.request();
  if (request.method() === "POST" && request.headers()["next-action"]) {
    await route.abort("failed");
  } else {
    await route.continue();
  }
}

async function confirmSaveDialog(page: Page) {
  await expect(
    page.getByRole("heading", { name: "Save this diagram" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Save", exact: true }).click();
}

test.describe("save recovery (L1)", () => {
  test("save failure recovers", async ({ page }) => {
    await signIn(page, user);
    await page.goto("/editor");

    // Make an edit: rename the diagram in the JSON editor, then blur so
    // useJsonDraft commits it.
    const diagramName = `Recovery ${randomUUID().slice(0, 8)}`;
    await page.getByRole("button", { name: /^Show JSON/ }).click();
    const editor = page.locator("textarea");
    const json = JSON.parse(await editor.inputValue());
    await editor.fill(JSON.stringify({ ...json, name: diagramName }, null, 2));
    await editor.blur();

    // The save request fails.
    await page.route("**/editor**", failServerActions);
    await (await openSaveMenu(page)).click();
    await confirmSaveDialog(page);

    const failed = await openSaveMenu(page);
    await expect(failed).toHaveText("Diagram Save Failed");
    await expect(editor).toHaveValue(new RegExp(diagramName));

    // Saving works again, and a retry succeeds.
    await page.unroute("**/editor**", failServerActions);
    await failed.click();
    await confirmSaveDialog(page);

    await expect(await openSaveMenu(page)).toHaveText("Save Diagram");
    await expect
      .poll(async () => {
        const { data } = await adminClient()
          .from("diagrams")
          .select("id")
          .eq("owner_id", user.id)
          .eq("name", diagramName);
        return data?.length ?? 0;
      })
      .toBe(1);
  });
});
