import type { EditableShortcut } from "@/features/diagram/shortcut";
import type { Diagram, Shortcut } from "@/features/spec/diagramSchema";
import type { Layout } from "@/features/spec/layoutSchema";

type Key = Layout["rows"][number][number];

/* Builders: a valid value that a test changes in one place. */

export function makeShortcut(overrides: Partial<Shortcut> = {}): Shortcut {
  return { keys: ["a"], description: ["x"], ...overrides };
}

export function makeDiagram(overrides: Partial<Diagram> = {}): Diagram {
  return { name: "A", shortcuts: [makeShortcut()], ...overrides };
}

export function makeKey(overrides: Partial<Key> = {}): Key {
  return { id: "a", label: "A", ...overrides };
}

const LAYOUT_KEY_IDS = [
  "a",
  "t",
  "h",
  "ctrl-left",
  "shift-left",
  "alt-left",
  "meta-left",
  "ctrl-right",
  "shift-right",
];

export function makeLayout(rows?: Key[][]): Layout {
  return {
    name: "Test layout",
    rows: rows ?? [
      LAYOUT_KEY_IDS.map((id) => makeKey({ id, label: id.slice(0, 20) })),
    ],
  };
}

export function makeEditable(
  overrides: Partial<EditableShortcut> = {},
): EditableShortcut {
  return {
    heldKeys: "",
    lastKey: "a",
    description: "x",
    mode: "",
    ...overrides,
  };
}
