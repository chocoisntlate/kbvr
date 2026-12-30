import { expect, it } from "vitest";
import { makeDiagram, makeShortcut } from "@/test/builders";
import { isSameDiagram } from "./isSameDiagram";

const diagram = makeDiagram({ description: "d" });

it("ignores the order of fields and unset ones", () => {
  const { name, ...rest } = diagram;
  expect(isSameDiagram(diagram, { ...rest, modes: undefined, name })).toBe(
    true,
  );
});

it("sees a change inside a shortcut", () => {
  const shortcuts = [makeShortcut({ description: ["y"] })];
  expect(isSameDiagram(diagram, { ...diagram, shortcuts })).toBe(false);
});
