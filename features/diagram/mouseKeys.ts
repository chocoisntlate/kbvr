import type { Diagram } from "../spec/diagramSchema";
import type { Layout } from "../spec/layoutSchema";

/** Mouse keys work on every layout, without being part of it. */
export const MOUSE_KEYS = [
  { id: "mouse-left", label: "Left click", widthScale: 2 },
  { id: "mouse-right", label: "Right click", widthScale: 2 },
  { id: "mouse-middle", label: "Middle click", widthScale: 2 },
  { id: "mouse-4", label: "Mouse 4", widthScale: 2 },
  { id: "mouse-5", label: "Mouse 5", widthScale: 2 },
  { id: "wheel-up", label: "Wheel up", widthScale: 2 },
  { id: "wheel-down", label: "Wheel down", widthScale: 2 },
];

/** The mouse keys to show below the layout: none until one is bound or held. */
export function getMouseRow(
  diagram: Diagram,
  layout: Layout,
  heldKeys: Set<string>,
): Layout["rows"][number] {
  const used = new Set([
    ...heldKeys,
    ...diagram.shortcuts.flatMap(({ keys }) => keys),
  ]);
  const layoutIds = new Set(layout.rows.flat().map(({ id }) => id));
  const row = MOUSE_KEYS.filter(({ id }) => !layoutIds.has(id));
  return row.some(({ id }) => used.has(id)) ? row : [];
}
