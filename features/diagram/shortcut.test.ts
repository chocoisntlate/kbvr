import { describe, expect, it } from "vitest";

import { makeEditable, makeLayout } from "@/test/builders";

import {
  EditableShortcut,
  getValidKeyIds,
  normalizeShortcut,
  validateShortcut,
} from "./shortcut";

const validKeyIds = getValidKeyIds(makeLayout());

function validate(draft: EditableShortcut[], index = draft.length - 1) {
  return validateShortcut(draft[index], {
    index,
    draft,
    validKeyIds,
    modes: ["normal", "insert"],
  });
}

describe("validateShortcut (F3)", () => {
  it("accepts known keys", () => {
    const result = validate([
      makeEditable({ modifierKeys: "ctrl-left", triggerKey: "t" }),
    ]);
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.keys).toEqual(["ctrl-left", "t"]);
  });

  it("rejects unknown trigger", () => {
    const result = validate([makeEditable({ triggerKey: "zz" })]);
    expect(result.success).toBe(false);
    if (!result.success) expect(result.errors.triggerKey).toBeDefined();
  });

  it("rejects unknown modifier", () => {
    const result = validate([
      makeEditable({ modifierKeys: "hyper", triggerKey: "t" }),
    ]);
    expect(result.success).toBe(false);
    if (!result.success) expect(result.errors.modifierKeys).toBeDefined();
  });

  it("detects reordered duplicate", () => {
    const result = validate([
      makeEditable({ modifierKeys: "ctrl-left shift-left", triggerKey: "t" }),
      makeEditable({ modifierKeys: "shift-left ctrl-left", triggerKey: "t" }),
    ]);
    expect(result.success).toBe(false);
    if (!result.success) expect(result.errors.triggerKey).toContain("entry #1");
  });

  it("ignores itself", () => {
    expect(validate([makeEditable()]).success).toBe(true);
  });

  it("allows same keys in other mode", () => {
    const result = validate([
      makeEditable({
        modifierKeys: "ctrl-left",
        triggerKey: "t",
        mode: "normal",
      }),
      makeEditable({
        modifierKeys: "ctrl-left",
        triggerKey: "t",
        mode: "insert",
      }),
    ]);
    expect(result.success).toBe(true);
  });

  it("rejects a mode the diagram does not declare", () => {
    const draft = [makeEditable({ mode: "visual" })];
    for (const modes of [["normal"], [], undefined]) {
      const result = validateShortcut(draft[0], {
        index: 0,
        draft,
        validKeyIds,
        modes,
      });
      expect(result.success).toBe(false);
      if (!result.success) expect(result.errors.mode).toBeDefined();
    }
  });

  it("rejects empty description", () => {
    const result = validate([makeEditable({ description: "\n  \n\n" })]);
    expect(result.success).toBe(false);
    if (!result.success) expect(result.errors.description).toBeDefined();
  });

  it("splits tags", () => {
    expect(
      normalizeShortcut(makeEditable({ tags: "tab,, google chrome " })).tags,
    ).toEqual(["tab", "google chrome"]);
  });

  it("empty tags become undefined", () => {
    expect(normalizeShortcut(makeEditable({ tags: "" })).tags).toBeUndefined();
  });

  // pins R3: more than four modifiers must be an error, not silently truncated.
  it("rejects too many modifiers", () => {
    const result = validate([
      makeEditable({
        modifierKeys: "ctrl-left shift-left alt-left meta-left ctrl-right",
        triggerKey: "t",
      }),
    ]);
    expect(result.success).toBe(false);
  });

  // Added after the LO4 analysis: a cleared mode ("") means "no mode".
  it("treats cleared mode as no mode", () => {
    const result = validate([
      makeEditable({
        modifierKeys: "ctrl-left",
        triggerKey: "t",
        mode: undefined,
      }),
      makeEditable({ modifierKeys: "ctrl-left", triggerKey: "t", mode: "" }),
    ]);
    expect(result.success).toBe(false);
    if (!result.success)
      expect(result.errors.triggerKey).toContain("Duplicate");
  });
});

// White-box: cases added for branches that coverage showed were never taken.
describe("validateShortcut (F3), white-box", () => {
  // Takes parseKeys' "no trigger" branch (shortcut.ts:52) and the schema's
  // `keys` error being mapped to the trigger field (shortcut.ts:127).
  it("reports empty keys on the trigger field", () => {
    const result = validate([
      makeEditable({ modifierKeys: "", triggerKey: "" }),
    ]);
    expect(result.success).toBe(false);
    if (!result.success) expect(result.errors.triggerKey).toBeDefined();
  });
});
