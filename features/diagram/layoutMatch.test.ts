import fc from "fast-check";
import { describe, expect, it } from "vitest";

import {
  arbLayout,
  makeDiagram,
  makeKey,
  makeLayout,
  makeShortcut,
} from "@/test/builders";

import { fingerprintLayout, getLayoutMismatch } from "./layoutMatch";

describe("layout matching (F6)", () => {
  it("property: order invariant", () => {
    const shuffle = <T>(items: T[]) =>
      fc.shuffledSubarray(items, {
        minLength: items.length,
        maxLength: items.length,
      });

    // A random layout paired with a copy whose rows, and the keys inside
    // each row, are shuffled.
    const arbLayoutAndShuffled = arbLayout.chain((layout) =>
      fc.tuple(
        fc.constant(layout),
        fc
          .tuple(...layout.rows.map((row) => shuffle(row)))
          .chain((rows) => shuffle(rows)),
      ),
    );

    fc.assert(
      fc.property(arbLayoutAndShuffled, ([layout, rows]) => {
        expect(fingerprintLayout({ ...layout, rows })).toBe(
          fingerprintLayout(layout),
        );
      }),
      { numRuns: 500 },
    );
  });

  it("spacers ignored", () => {
    const layout = makeLayout();
    const withSpacer = makeLayout([
      ...layout.rows,
      [makeKey({ id: null, label: "" })],
    ]);
    expect(fingerprintLayout(withSpacer)).toBe(fingerprintLayout(layout));
  });

  it("new key changes fingerprint", () => {
    const layout = makeLayout();
    const withF13 = makeLayout([
      ...layout.rows,
      [makeKey({ id: "f13", label: "F13" })],
    ]);
    expect(fingerprintLayout(withF13)).not.toBe(fingerprintLayout(layout));
  });

  it("lists missing IDs", () => {
    const diagram = makeDiagram({
      shortcuts: [
        makeShortcut({ keys: ["ctrl-left", "f13"] }),
        makeShortcut({ keys: ["hyper", "t"] }),
      ],
    });
    expect(getLayoutMismatch(diagram, makeLayout())).toEqual({
      missingKeyIds: ["f13", "hyper"],
      count: 2,
    });
  });

  it("no duplicates in missing", () => {
    const diagram = makeDiagram({
      shortcuts: [
        makeShortcut({ keys: ["f13"] }),
        makeShortcut({ keys: ["ctrl-left", "f13"] }),
        makeShortcut({ keys: ["shift-left", "f13"] }),
      ],
    });
    expect(getLayoutMismatch(diagram, makeLayout())).toEqual({
      missingKeyIds: ["f13"],
      count: 1,
    });
  });
});
