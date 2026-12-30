type Position = { left: number; top: number };

/**
 * Which item an arrow key leads to in a list of packed columns: up and down
 * stay in the column, left and right go to the nearest item beside it.
 * Returns the same index at an edge. Items are ordered downwards per column.
 */
export function moveInColumns(
  items: Position[],
  from: number,
  key: "ArrowUp" | "ArrowDown" | "ArrowLeft" | "ArrowRight",
): number {
  const { left, top } = items[from];
  const indexes = items.map((_, index) => index);

  if (key === "ArrowDown") {
    return indexes.find((i) => i > from && items[i].left === left) ?? from;
  }
  if (key === "ArrowUp") {
    return indexes.findLast((i) => i < from && items[i].left === left) ?? from;
  }

  const lefts = items.map((item) => item.left);
  const nextLeft =
    key === "ArrowRight"
      ? Math.min(...lefts.filter((l) => l > left))
      : Math.max(...lefts.filter((l) => l < left));
  const distance = (i: number) => Math.abs(items[i].top - top);
  return indexes
    .filter((i) => items[i].left === nextLeft)
    .reduce(
      (best, i) => (best === from || distance(i) < distance(best) ? i : best),
      from,
    );
}
