import { QWERTY_US_80 } from "@/examples/default.layout";
import type { Diagram } from "../spec/diagramSchema";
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

export function appendLayout(diagram: Diagram, layout: Layout): Diagram {
  return { ...diagram, layouts: [...(diagram.layouts ?? []), layout] };
}

export function removeLayoutAt(diagram: Diagram, index: number): Diagram {
  const { layouts = [], ...rest } = diagram;
  const left = layouts.toSpliced(getShownIndex(diagram, index), 1);
  return left.length > 0 ? { ...rest, layouts: left } : rest;
}
