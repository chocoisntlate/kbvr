import { expect, it } from "vitest";
import { moveInColumns } from "./moveInColumns";

// 0 is tall, so 3 and 4 both end up in the second column:
//   0 1 2
//   0 3 .
//   0 4 .
//   5 . .
const items = [
  { left: 0, top: 0 },
  { left: 100, top: 0 },
  { left: 200, top: 0 },
  { left: 100, top: 20 },
  { left: 100, top: 40 },
  { left: 0, top: 60 },
];

it.each([
  ["ArrowDown", 0, 5],
  ["ArrowDown", 1, 3],
  ["ArrowUp", 5, 0],
  ["ArrowUp", 4, 3],
  ["ArrowRight", 5, 4],
  ["ArrowRight", 4, 2],
  ["ArrowLeft", 3, 0],
  ["ArrowLeft", 4, 5],
] as const)("%s from %i leads to %i", (key, from, to) => {
  expect(moveInColumns(items, from, key)).toBe(to);
});

it.each([
  ["ArrowUp", 1],
  ["ArrowDown", 5],
  ["ArrowLeft", 0],
  ["ArrowRight", 2],
] as const)("%s stays on %i at the edge", (key, from) => {
  expect(moveInColumns(items, from, key)).toBe(from);
});
