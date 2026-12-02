import fc from "fast-check";
import { describe, expect, it } from "vitest";

import {
  arbActiveMode,
  arbDiagram,
  makeDiagram,
  makeShortcut,
} from "@/test/builders";

import { searchShortcuts } from "./searchShortcuts";

const diagram = makeDiagram({
  modes: ["normal", "insert"],
  shortcuts: [
    makeShortcut({
      keys: ["ctrl-left", "t"],
      description: ["Open a new tab"],
      mode: "normal",
    }),
    makeShortcut({
      keys: ["ctrl-left", "w"],
      description: ["Close window", "Close tab"],
      mode: "normal",
    }),
    makeShortcut({
      keys: ["i"],
      description: ["Insert text"],
      mode: "insert",
    }),
  ],
});

const descriptionsOf = (query: string, mode: string | null = null) =>
  searchShortcuts(diagram, query, mode).map((r) => r.description);

describe("searchShortcuts (F4)", () => {
  it("matches substring", () => {
    const single = makeDiagram({
      shortcuts: [makeShortcut({ description: ["Open a new tab"] })],
    });
    expect(searchShortcuts(single, "tab", null)).toHaveLength(1);
  });

  it("ignores case", () => {
    expect(descriptionsOf("TAB")).toEqual(descriptionsOf("tab"));
  });

  it("trims whitespace", () => {
    expect(descriptionsOf("  tab  ")).toEqual(descriptionsOf("tab"));
  });

  it("empty query returns all", () => {
    expect(searchShortcuts(diagram, "", null)).toHaveLength(4);
  });

  it("filters by mode", () => {
    const results = searchShortcuts(diagram, "", "normal");
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((r) => r.shortcut.mode !== "insert")).toBe(true);
  });

  it("null mode returns all modes", () => {
    const modes = new Set(
      searchShortcuts(diagram, "", null).map((r) => r.shortcut.mode),
    );
    expect(modes).toEqual(new Set(["normal", "insert"]));
  });

  it("unique result keys", () => {
    const two = makeDiagram({
      shortcuts: [makeShortcut({ description: ["first", "second"] })],
    });
    expect(searchShortcuts(two, "", null).map((r) => r.key)).toEqual([
      "0-0",
      "0-1",
    ]);
  });

  it("property: results contain query", () => {
    fc.assert(
      fc.property(arbDiagram, fc.string(), arbActiveMode, (d, query, mode) => {
        const needle = query.trim().toLowerCase();
        for (const result of searchShortcuts(d, query, mode)) {
          expect(result.description.toLowerCase()).toContain(needle);
        }
      }),
      { numRuns: 500 },
    );
  });

  it("property: subset of all", () => {
    fc.assert(
      fc.property(arbDiagram, fc.string(), arbActiveMode, (d, query, mode) => {
        const all = new Set(searchShortcuts(d, "", mode).map((r) => r.key));
        for (const result of searchShortcuts(d, query, mode)) {
          expect(all.has(result.key)).toBe(true);
        }
      }),
      { numRuns: 500 },
    );
  });
});
