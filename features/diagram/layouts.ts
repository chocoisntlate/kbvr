import { QWERTY_US_80 } from "@/examples/default.layout";
import { MAX_LAYOUTS, type Diagram } from "../spec/diagramSchema";
import type { Layout } from "../spec/layoutSchema";

/** Editing the diagram can remove the layout that is showing. */
export function getShownIndex({ layouts = [] }: Diagram, index: number) {
  return index < layouts.length ? index : 0;
}

/** A diagram without layouts of its own shows on the standard one. */
export function getShownLayout(diagram: Diagram, index: number): Layout {
  return diagram.layouts?.[getShownIndex(diagram, index)] ?? QWERTY_US_80;
}

/** Replaces the shown layout; without any, it becomes the first. */
export function replaceLayout(
  diagram: Diagram,
  index: number,
  layout: Layout,
): Diagram {
  const { layouts = [] } = diagram;
  return {
    ...diagram,
    layouts: layouts.toSpliced(getShownIndex(diagram, index), 1, layout),
  };
}

/** Same keys in the same places. Names and descriptions don't count. */
function isSameKeyboard(a: Layout, b: Layout): boolean {
  // The database doesn't keep the order of a key's fields.
  const keysOf = ({ rows }: Layout) =>
    JSON.stringify(
      rows.map((row) =>
        row.map(({ id, label, widthScale = 1 }) => [id, label, widthScale]),
      ),
    );
  return keysOf(a) === keysOf(b);
}

/** Why the layout can't be added, or null if it can. */
export function getAddLayoutError(
  { layouts = [] }: Diagram,
  layout: Layout,
): string | null {
  const same = layouts.find((other) => isSameKeyboard(other, layout));
  if (same) return `This diagram already has this layout, as "${same.name}".`;
  return layouts.length >= MAX_LAYOUTS
    ? `A diagram can have at most ${MAX_LAYOUTS} layouts.`
    : null;
}

export function appendLayout(diagram: Diagram, layout: Layout): Diagram {
  return { ...diagram, layouts: [...(diagram.layouts ?? []), layout] };
}

/** Makes the shown layout the one that the diagram opens with. */
export function moveLayoutFirst(diagram: Diagram, index: number): Diagram {
  const { layouts = [] } = diagram;
  const shown = getShownIndex(diagram, index);
  return {
    ...diagram,
    layouts: [
      ...layouts.slice(shown, shown + 1),
      ...layouts.toSpliced(shown, 1),
    ],
  };
}

export function removeLayoutAt(diagram: Diagram, index: number): Diagram {
  const { layouts = [], ...rest } = diagram;
  const left = layouts.toSpliced(getShownIndex(diagram, index), 1);
  return left.length > 0 ? { ...rest, layouts: left } : rest;
}
