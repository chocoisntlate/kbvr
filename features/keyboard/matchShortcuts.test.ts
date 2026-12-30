import { describe, expect, it } from "vitest";

import { makeShortcut } from "@/test/builders";

import { getMatchingShortcuts } from "./matchShortcuts";

const newTab = makeShortcut({
  keys: ["ctrl-left", "t"],
  description: ["New tab"],
});

describe("getMatchingShortcuts", () => {
  it.each([
    { name: "full combo", pressed: ["ctrl-left", "t"], expected: [newTab] },
    { name: "modifier held", pressed: ["ctrl-left"], expected: [newTab] },
    { name: "trigger alone", pressed: ["t"], expected: [] },
    {
      name: "extra key held",
      pressed: ["ctrl-left", "shift-left"],
      expected: [],
    },
  ])("$name", ({ pressed, expected }) => {
    expect(getMatchingShortcuts([newTab], new Set(pressed))).toEqual(expected);
  });

  it("single-key shortcut, nothing held", () => {
    const h = makeShortcut({ keys: ["h"], description: ["Move left"] });
    expect(getMatchingShortcuts([h], new Set())).toEqual([h]);
  });

  it("conflict combined", () => {
    const other = makeShortcut({
      keys: ["ctrl-left", "t"],
      description: ["Transpose"],
    });
    expect(
      getMatchingShortcuts([newTab, other], new Set(["ctrl-left"])),
    ).toEqual([newTab, other]);
  });
});
