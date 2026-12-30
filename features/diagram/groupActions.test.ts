import { expect, it } from "vitest";
import { makeShortcut } from "@/test/builders";
import { groupActionsByMode } from "./groupActions";

it("joins actions of the same mode, in the order modes first appear", () => {
  const groups = groupActionsByMode([
    makeShortcut({ mode: "normal", description: ["dd", "dw"] }),
    makeShortcut({ mode: "visual", description: ["delete"] }),
    makeShortcut({ mode: "normal", description: ["d$"] }),
    makeShortcut({ description: ["no mode"] }),
  ]);

  expect(groups).toEqual([
    { mode: "normal", actions: ["dd", "dw", "d$"] },
    { mode: "visual", actions: ["delete"] },
    { mode: undefined, actions: ["no mode"] },
  ]);
});
