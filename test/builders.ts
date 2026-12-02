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

/* ---------- Sized diagrams for the P1 benchmark ---------- */

/** Small seeded PRNG (mulberry32), so generated data is the same every run. */
export function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const WORDS = [
  "new",
  "tab",
  "window",
  "close",
  "open",
  "next",
  "previous",
  "find",
  "replace",
  "save",
  "file",
  "line",
  "word",
  "cursor",
  "move",
  "select",
  "delete",
  "copy",
  "paste",
  "undo",
  "redo",
  "search",
  "panel",
  "split",
  "focus",
  "toggle",
  "comment",
  "format",
  "indent",
  "jump",
];
const SIZED_MODES = ["normal", "insert", "visual"];
const SIZED_KEYS = ["ctrl-left", "shift-left", "alt-left", "meta-left"];

/**
 * A valid diagram with exactly `size` shortcuts: 1–3 keys and 1–3
 * descriptions of 2–6 words each, spread across three modes. Deterministic
 * for a given seed. This is the LO2 "generator that builds Diagrams with a
 * chosen number of shortcuts".
 */
export function makeDiagramOfSize(size: number, seed = 1): Diagram {
  const random = seededRandom(seed);
  const pick = <T>(items: T[]) => items[Math.floor(random() * items.length)];
  const between = (min: number, max: number) =>
    min + Math.floor(random() * (max - min + 1));

  const shortcuts: Shortcut[] = Array.from({ length: size }, (_, i) => ({
    keys: [
      ...Array.from({ length: between(0, 2) }, () => pick(SIZED_KEYS)),
      `k${i}`,
    ],
    description: Array.from({ length: between(1, 3) }, () =>
      Array.from({ length: between(2, 6) }, () => pick(WORDS)).join(" "),
    ),
    mode: pick(SIZED_MODES),
  }));

  return { name: `Generated ${size}`, modes: SIZED_MODES, shortcuts };
}
