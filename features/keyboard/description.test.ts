import { describe, expect, it } from "vitest";

import { makeShortcut } from "@/test/builders";

import { getKeyDescription } from "./description";

const newTab = makeShortcut({
  keys: ["ctrl-left", "t"],
  description: ["New tab"],
});

describe("getKeyDescription (F5)", () => {
  it.each([
    { name: "full combo", pressed: ["ctrl-left", "t"], expected: ["New tab"] },
    { name: "modifier held", pressed: ["ctrl-left"], expected: ["New tab"] },
    { name: "trigger alone", pressed: ["t"], expected: undefined },
    {
      name: "extra key held",
      pressed: ["ctrl-left", "shift-left"],
      expected: undefined,
    },
  ])("$name", ({ pressed, expected }) => {
    expect(getKeyDescription([newTab], new Set(pressed))).toEqual(expected);
  });

  it("single-key shortcut, nothing held", () => {
    const h = makeShortcut({ keys: ["h"], description: ["Move left"] });
    expect(getKeyDescription([h], new Set())).toEqual(["Move left"]);
  });

  it("conflict combined", () => {
    const other = makeShortcut({
      keys: ["ctrl-left", "t"],
      description: ["Transpose"],
    });
    expect(getKeyDescription([newTab, other], new Set(["ctrl-left"]))).toEqual([
      "New tab",
      "Transpose",
    ]);
  });

  it("no candidates", () => {
    expect(
      getKeyDescription(undefined, new Set(["ctrl-left"])),
    ).toBeUndefined();
  });
});
