import { describe, expect, it } from "vitest";

import vimDiagram from "@/examples/vim.diagram.json";
import { makeDiagram, makeShortcut } from "@/test/builders";

import { DiagramSchema } from "./diagramSchema";

const isValid = (value: unknown) => DiagramSchema.safeParse(value).success;

const keyIds = (n: number) => Array.from({ length: n }, (_, i) => `k${i}`);
const descriptions = (n: number) =>
  Array.from({ length: n }, (_, i) => `description ${i}`);

describe("DiagramSchema (F1, F8)", () => {
  it("accepts minimal diagram", () => {
    expect(
      isValid({ name: "A", shortcuts: [{ keys: ["a"], description: ["x"] }] }),
    ).toBe(true);
  });

  it("accepts vim example", () => {
    expect(isValid(vimDiagram)).toBe(true);
  });

  it("rejects empty name", () => {
    expect(isValid(makeDiagram({ name: "" }))).toBe(false);
  });

  it("accepts 100 char name", () => {
    expect(isValid(makeDiagram({ name: "n".repeat(100) }))).toBe(true);
  });

  it("rejects 101 char name", () => {
    expect(isValid(makeDiagram({ name: "n".repeat(101) }))).toBe(false);
  });

  it("rejects no shortcuts", () => {
    expect(isValid(makeDiagram({ shortcuts: [] }))).toBe(false);
  });

  it("rejects zero keys", () => {
    expect(
      isValid(makeDiagram({ shortcuts: [makeShortcut({ keys: [] })] })),
    ).toBe(false);
  });

  it("accepts five keys", () => {
    expect(
      isValid(makeDiagram({ shortcuts: [makeShortcut({ keys: keyIds(5) })] })),
    ).toBe(true);
  });

  it("rejects six keys", () => {
    expect(
      isValid(makeDiagram({ shortcuts: [makeShortcut({ keys: keyIds(6) })] })),
    ).toBe(false);
  });

  it("rejects 51 char key ID", () => {
    expect(
      isValid(
        makeDiagram({ shortcuts: [makeShortcut({ keys: ["k".repeat(51)] })] }),
      ),
    ).toBe(false);
  });

  it("accepts ten descriptions", () => {
    expect(
      isValid(
        makeDiagram({
          shortcuts: [makeShortcut({ description: descriptions(10) })],
        }),
      ),
    ).toBe(true);
  });

  it("rejects eleven descriptions", () => {
    expect(
      isValid(
        makeDiagram({
          shortcuts: [makeShortcut({ description: descriptions(11) })],
        }),
      ),
    ).toBe(false);
  });

  it("rejects empty description", () => {
    expect(
      isValid(
        makeDiagram({ shortcuts: [makeShortcut({ description: [""] })] }),
      ),
    ).toBe(false);
  });

  // pins R4: a shortcut's mode must be one of the diagram's declared modes.
  it("rejects undeclared mode", () => {
    expect(
      isValid(
        makeDiagram({
          modes: ["normal"],
          shortcuts: [makeShortcut({ mode: "visual" })],
        }),
      ),
    ).toBe(false);
  });
});
