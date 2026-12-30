import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { DiagramSchema } from "@/features/spec/diagramSchema";
import { getValidKeyIds } from "@/features/diagram/shortcut";
import { withLayoutKeys } from "@/features/ai/withLayoutKeys";
import { makeKey, makeLayout } from "@/test/builders";
import { QWERTY_US_80 } from "./default.layout";

const prompt = readFileSync("PROMPT.md", "utf8");
const block = (language: string) =>
  prompt.split(`\n\`\`\`${language}\n`)[1].split("\n```")[0];
const layoutIds = getValidKeyIds(QWERTY_US_80);

it("lists exactly the key IDs of the default layout", () => {
  expect(block("text").split(/\s+/).sort()).toEqual([...layoutIds].sort());
});

it("shows an example that can be imported", () => {
  const { shortcuts } = DiagramSchema.parse(JSON.parse(block("json")));
  const unknown = shortcuts
    .flatMap(({ keys }) => keys)
    .filter((key) => !layoutIds.has(key));
  expect(unknown).toEqual([]);
});

it("swaps in the key IDs of another layout", () => {
  const layout = makeLayout([
    [makeKey({ id: "a" }), makeKey({ id: null, label: "" })],
    [makeKey({ id: "$&" })],
  ]);
  const result = withLayoutKeys(prompt, layout);
  expect(result).toContain("```text\na\n$&\n```");
  expect(result).not.toContain("page-up");
});
