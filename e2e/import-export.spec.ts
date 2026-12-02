import { readFile } from "node:fs/promises";
import path from "node:path";

import { expect, test } from "@playwright/test";

import {
  DEFAULT_DIAGRAM_MARKER,
  expectDiagramLoaded,
  exportDiagram,
  importDiagram,
  importError,
} from "./support/editor";

const VIM_FIXTURE = path.join(__dirname, "..", "examples", "vim.diagram.json");

test.beforeEach(async ({ page }) => {
  await page.goto("/editor");
  await expectDiagramLoaded(page, DEFAULT_DIAGRAM_MARKER);
});

test.describe("import and export (S1, S3)", () => {
  test("import export round trip", async ({ page }) => {
    await importDiagram(page, VIM_FIXTURE);
    await expectDiagramLoaded(page, "Move cursor left");

    const exported = await exportDiagram(page);
    const original = JSON.parse(await readFile(VIM_FIXTURE, "utf8"));
    expect(exported).toEqual(original);
  });

  // pins R1: imports must be validated against the schema, not put straight
  // into state.
  test("reject missing shortcuts", async ({ page }) => {
    await importDiagram(page, {
      name: "broken.diagram.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify({ name: "Broken" })),
    });

    await expectDiagramLoaded(page, DEFAULT_DIAGRAM_MARKER);
    await expect(importError(page, /shortcuts/i)).toBeVisible();
  });

  // pins R2: a file that isn't JSON must show an error, not just log one.
  test("reject non-JSON", async ({ page }) => {
    await importDiagram(page, {
      name: "notes.txt",
      mimeType: "text/plain",
      buffer: Buffer.from("these are not keyboard shortcuts"),
    });

    await expectDiagramLoaded(page, DEFAULT_DIAGRAM_MARKER);
    await expect(importError(page, /JSON/i)).toBeVisible();
  });
});
