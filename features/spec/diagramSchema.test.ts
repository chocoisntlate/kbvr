import { describe, expect, it } from "vitest";

import vimDiagram from "@/examples/vim.diagram.json";
import { makeDiagram, makeShortcut } from "@/test/builders";

import { DiagramSchema } from "./diagramSchema";

const isValid = (value: unknown) => DiagramSchema.safeParse(value).success;

describe("DiagramSchema", () => {
  it("accepts vim example", () => {
    expect(isValid(vimDiagram)).toBe(true);
  });

  // A shortcut's mode must be one of the diagram's declared modes.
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
