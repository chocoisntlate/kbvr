import fc from "fast-check";

import type { EditableShortcut } from "@/features/diagram/shortcut";
import type { Diagram, Shortcut } from "@/features/spec/diagramSchema";
import type { Layout } from "@/features/spec/layoutSchema";

type Key = Layout["rows"][number][number];

/* ---------- Builders: a valid value that a test changes in one place ---------- */

export function makeShortcut(overrides: Partial<Shortcut> = {}): Shortcut {
  return { keys: ["a"], description: ["x"], ...overrides };
}

export function makeDiagram(overrides: Partial<Diagram> = {}): Diagram {
  return { name: "A", shortcuts: [makeShortcut()], ...overrides };
}

export function makeKey(overrides: Partial<Key> = {}): Key {
  return { id: "a", label: "A", ...overrides };
}

export const LAYOUT_KEY_IDS = [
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
  return { modifierKeys: "", triggerKey: "a", description: "x", ...overrides };
}

/* ---------- Generators for property-based tests ---------- */

const MODES = ["normal", "insert", "visual"];

export const arbShortcut: fc.Arbitrary<Shortcut> = fc.record(
  {
    keys: fc.array(fc.string({ minLength: 1, maxLength: 10 }), {
      minLength: 1,
      maxLength: 5,
    }),
    description: fc.array(fc.string({ minLength: 1, maxLength: 40 }), {
      minLength: 1,
      maxLength: 10,
    }),
    mode: fc.constantFrom(...MODES),
  },
  { requiredKeys: ["keys", "description"] },
);

export const arbDiagram: fc.Arbitrary<Diagram> = fc.record({
  name: fc.string({ minLength: 1, maxLength: 100 }),
  modes: fc.constant(MODES),
  shortcuts: fc.array(arbShortcut, { minLength: 1, maxLength: 20 }),
});

export const arbActiveMode: fc.Arbitrary<string | null> = fc.option(
  fc.constantFrom(...MODES),
  { nil: null },
);

const arbRealKey: fc.Arbitrary<Key> = fc
  .string({ minLength: 1, maxLength: 20 })
  .map((id) => ({ id, label: id }));

const arbSpacer: fc.Arbitrary<Key> = fc.constant({ id: null, label: "" });

export const arbLayout: fc.Arbitrary<Layout> = fc
  .array(fc.array(fc.oneof(arbRealKey, arbSpacer), { minLength: 1 }), {
    minLength: 1,
    maxLength: 6,
  })
  .map((rows) => ({ name: "Generated", rows }));
