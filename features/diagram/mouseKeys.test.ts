import { describe, expect, it } from "vitest";

import {
  makeDiagram,
  makeKey,
  makeLayout,
  makeShortcut,
} from "@/test/builders";

import { getLayoutMismatch } from "./layoutMatch";
import { getMouseRow, MOUSE_KEYS } from "./mouseKeys";
import { getKeyLabels } from "./shortcut";

const mouseDiagram = makeDiagram({
  shortcuts: [makeShortcut({ keys: ["ctrl-left", "wheel-down"] })],
});

describe("mouse keys", () => {
  it("hidden until one is bound or held", () => {
    const diagram = makeDiagram();
    const layout = makeLayout();
    expect(getMouseRow(diagram, layout, new Set())).toEqual([]);
    expect(getMouseRow(mouseDiagram, layout, new Set())).toEqual(MOUSE_KEYS);
    expect(getMouseRow(diagram, layout, new Set(["mouse-4"]))).toEqual(
      MOUSE_KEYS,
    );
  });

  it("a layout's own mouse key wins", () => {
    const layout = makeLayout([[makeKey({ id: "mouse-4", label: "Side" })]]);
    const ids = getMouseRow(mouseDiagram, layout, new Set()).map((k) => k.id);
    expect(ids).toContain("wheel-down");
    expect(ids).not.toContain("mouse-4");
    expect(getKeyLabels(layout).get("mouse-4")).toBe("Side");
  });

  it("never missing from a layout", () => {
    expect(getLayoutMismatch(mouseDiagram, makeLayout()).count).toBe(0);
  });
});
