import { expect, it } from "vitest";
import { getExampleDiagram, searchExampleDiagrams } from "./examplePosts";

it("lists every example, and each one can be opened", () => {
  const posts = searchExampleDiagrams("");
  expect(posts).toHaveLength(2);
  expect(posts.every(({ id }) => getExampleDiagram(id))).toBe(true);
});

it("searches the examples by name, ignoring case", () => {
  expect(searchExampleDiagrams("VIM").map(({ id }) => id)).toEqual([
    "example-vim",
  ]);
});
