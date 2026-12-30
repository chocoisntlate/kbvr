import { describe, expect, it } from "vitest";
import { QWERTY_US_80 } from "@/examples/default.layout";
import { makeDiagram, makeLayout } from "@/test/builders";
import {
  appendLayout,
  getShownLayout,
  removeLayoutAt,
  replaceLayout,
} from "./layouts";

const a = { ...makeLayout(), name: "a" };
const b = { ...makeLayout(), name: "b" };
const c = { ...makeLayout(), name: "c" };
const none = makeDiagram();
const both = makeDiagram({ layouts: [a, b] });

describe("diagram layouts", () => {
  it("shows the standard layout when there are none", () => {
    expect(getShownLayout(none, 0)).toBe(QWERTY_US_80);
    expect(getShownLayout(makeDiagram({ layouts: [] }), 0)).toBe(QWERTY_US_80);
  });

  it("shows the first when the shown one is gone", () => {
    expect(getShownLayout(both, 1)).toBe(b);
    expect(getShownLayout(both, 2)).toBe(a);
  });

  it("replaces only the shown one", () => {
    expect(replaceLayout(both, 1, c).layouts).toEqual([a, c]);
    expect(replaceLayout(none, 0, c).layouts).toEqual([c]);
  });

  it("adds at the end, without the standard layout", () => {
    expect(appendLayout(both, c).layouts).toEqual([a, b, c]);
    expect(appendLayout(none, c).layouts).toEqual([c]);
  });

  it("removes the shown one, and the field with the last", () => {
    expect(removeLayoutAt(both, 0).layouts).toEqual([b]);
    expect(removeLayoutAt(makeDiagram({ layouts: [a] }), 0)).toEqual(none);
  });
});
