import { expect, it } from "vitest";
import { makeDiagram, makeLayout, makeShortcut } from "@/test/builders";
import { getMissingKeyIds } from "./layoutMatch";

it("lists each missing key once", () => {
  const diagram = makeDiagram({
    shortcuts: [
      makeShortcut({ keys: ["hyper", "t"] }),
      makeShortcut({ keys: ["ctrl-left", "f13"] }),
      makeShortcut({ keys: ["shift-left", "f13"] }),
    ],
  });
  expect(getMissingKeyIds(diagram, makeLayout())).toEqual(["f13", "hyper"]);
});
