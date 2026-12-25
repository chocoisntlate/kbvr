import { readFile } from "node:fs/promises";

import { expect, type Page } from "@playwright/test";

/** A file to import: a path on disk, or an in-memory file. */
export type ImportFile =
  | string
  | { name: string; mimeType: string; buffer: Buffer };

/** A description that only the default (introduction) diagram has. */
export const DEFAULT_DIAGRAM_MARKER = "Close Tab";

/** Import → "Import Diagram" → pick `file`, through the real menu. */
export async function importDiagram(page: Page, file: ImportFile) {
  await page.getByRole("button", { name: /^Import/ }).click();
  const chooserPromise = page.waitForEvent("filechooser");
  await page.getByRole("option", { name: "Import Diagram" }).click();
  const chooser = await chooserPromise;
  await chooser.setFiles(file);
}

/** Export → "Export Diagram", returning the downloaded JSON. */
export async function exportDiagram(page: Page): Promise<unknown> {
  await page.getByRole("button", { name: /^Export/ }).click();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("option", { name: "Export Diagram" }).click();
  const download = await downloadPromise;
  return JSON.parse(await readFile(await download.path(), "utf8"));
}

/**
 * Checks which diagram is loaded the way a user would: search for one of its
 * descriptions and expect a result. Clears the search afterwards.
 */
export async function expectDiagramLoaded(page: Page, description: string) {
  const search = page.getByPlaceholder(/Search shortcuts/);
  // If the editor crashed, the search box is gone: fail fast and say so.
  await expect(
    search,
    "editor is not rendered (did the page crash?)",
  ).toBeVisible({
    timeout: 5_000,
  });
  await search.fill(description);
  await expect(
    page.getByRole("listitem").filter({ hasText: description }).first(),
  ).toBeVisible();
  await search.fill("");
  await search.blur();
}

/**
 * The visible import error that S3 requires: an element with role="alert"
 * whose text names the problem. Save errors use the same element. Next.js's own route announcer also has
 * role="alert" (next/dist/client/route-announcer.js), so it is excluded.
 */
export function importError(page: Page, mentions: RegExp) {
  return page
    .locator('[role="alert"]:not(#__next-route-announcer__)')
    .filter({ hasText: mentions });
}

/** Opens the Save menu and returns its diagram option (label = save status). */
export async function openSaveMenu(page: Page) {
  await page.getByRole("button", { name: /^Save\s*▾/ }).click();
  return page.getByRole("option").filter({ hasText: /Diagram/ });
}
