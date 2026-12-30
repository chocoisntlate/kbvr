import { describe, expect, it } from "vitest";

import { makeDiagram, makeShortcut } from "@/test/builders";

import { searchShortcuts } from "./searchShortcuts";

const diagram = makeDiagram({
  modes: ["normal", "insert"],
  shortcuts: [
    makeShortcut({
      keys: ["ctrl-left", "shift-left", "t"],
      description: ["Open a new tab"],
      mode: "normal",
    }),
    makeShortcut({
      keys: ["ctrl-left", "w"],
      description: ["Close window", "Close tab"],
      mode: "normal",
    }),
    makeShortcut({
      keys: ["shift-left", "ctrl-left", "t"],
      description: ["Insert text"],
      mode: "insert",
    }),
  ],
});
const labels = new Map([
  ["ctrl-left", "Ctrl"],
  ["w", "W"],
]);

const actionsOf = (query: string, mode: string | null = null) =>
  searchShortcuts(diagram, labels, query, mode).map(({ shortcuts }) =>
    shortcuts.flatMap(({ description }) => description),
  );

const TAB = ["Open a new tab", "Insert text"];
const CLOSE = ["Close window", "Close tab"];

describe("searchShortcuts", () => {
  it("puts shortcuts with the same keys in one group", () => {
    expect(actionsOf("")).toEqual([TAB, CLOSE]);
  });

  it("keeps the whole group when one action matches", () => {
    expect(actionsOf("  INSERT ")).toEqual([TAB]);
  });

  it("finds a shortcut by its keys", () => {
    expect(actionsOf("ctrl + w")).toEqual([CLOSE]);
  });

  it("filters by mode", () => {
    expect(actionsOf("", "insert")).toEqual([["Insert text"]]);
  });
});
