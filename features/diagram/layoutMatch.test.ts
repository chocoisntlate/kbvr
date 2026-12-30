import { describe, expect, it } from "vitest";

import {
  makeDiagram,
  makeKey,
  makeLayout,
  makeShortcut,
} from "@/test/builders";

import { fingerprintLayout, getLayoutMismatch } from "./layoutMatch";

describe("layout matching", () => {
  it("order invariant", () => {
    const a = makeKey({ id: "a" });
    const b = makeKey({ id: "b" });
    const c = makeKey({ id: "c" });
    expect(fingerprintLayout(makeLayout([[c], [b, a]]))).toBe(
      fingerprintLayout(makeLayout([[a, b], [c]])),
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
