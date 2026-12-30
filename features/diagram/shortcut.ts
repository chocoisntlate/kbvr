import { Shortcut, ShortcutSchema } from "../spec/diagramSchema";
import { Layout } from "../spec/layoutSchema";
import { MOUSE_KEYS } from "./mouseKeys";

/** A shortcut as the text in the key panel's form. */
export type EditableShortcut = {
  heldKeys: string; // e.g. "ctrl-left + shift-left"; empty for none
  lastKey: string; // ID of the key that completes the shortcut; not editable
  description: string; // one action per line
  mode: string; // empty for no mode
};

export type FieldErrors = Partial<Record<keyof Shortcut, string>>;

export type ValidationResult =
  | { success: true; data: Shortcut }
  | { success: false; errors: FieldErrors };

/** Key ID → label, for the keys that a diagram can use. */
export type KeyLabels = Map<string, string>;

const MAX_KEYS = 5;

export function getKeyLabels(layout: Layout): KeyLabels {
  const labels: KeyLabels = new Map(
    layout.rows.flat().flatMap(({ id, label }) => (id ? [[id, label]] : [])),
  );
  for (const { id, label } of MOUSE_KEYS) {
    if (!labels.has(id)) labels.set(id, label);
  }
  return labels;
}

/** The layout's own keys, without the mouse keys. */
export function getValidKeyIds(layout: Layout): Set<string> {
  return new Set(layout.rows.flat().flatMap(({ id }) => id ?? []));
}

export function getDisplayKey(shortcut: Shortcut): string {
  return shortcut.keys[shortcut.keys.length - 1];
}

export function formatKeys(keys: string[], labels: KeyLabels): string {
  return keys.map((key) => labels.get(key) ?? key).join(" + ");
}

export function haveSameKeys(a: Iterable<string>, b: Iterable<string>) {
  return [...a].sort().join("\n") === [...b].sort().join("\n");
}

/** Finds a key by its ID or label; of keys sharing a label, the first. */
function findKey(name: string, labels: KeyLabels): string | undefined {
  if (labels.has(name)) return name;
  const lower = name.toLowerCase();
  return [...labels].find(([, label]) => label.toLowerCase() === lower)?.[0];
}

function parseKeys(text: string, labels: KeyLabels): string[] {
  return text
    .trim()
    .split(/\s+\+\s+/)
    .flatMap((name) =>
      // Only split further when needed: a label can be "+" or contain a space.
      findKey(name, labels) ? [name] : name.split(/[+\s]+/).filter(Boolean),
    )
    .map((name) => findKey(name, labels) ?? name);
}

export function toEditable(shortcut: Shortcut): EditableShortcut {
  return {
    heldKeys: shortcut.keys.slice(0, -1).join(" + "),
    lastKey: getDisplayKey(shortcut),
    description: shortcut.description.join("\n"),
    mode: shortcut.mode ?? "",
  };
}

export function validateShortcut(
  input: EditableShortcut,
  labels: KeyLabels,
  otherShortcuts: Shortcut[],
): ValidationResult {
  const heldKeys = parseKeys(input.heldKeys, labels);
  const keys = [...heldKeys, input.lastKey];
  const data: Shortcut = {
    keys,
    description: input.description
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean),
    mode: input.mode || undefined,
  };
  const errors: FieldErrors = {};

  const unknownKey = keys.find((key) => !labels.has(key));
  const duplicate = otherShortcuts.find(
    (other) => other.mode === data.mode && haveSameKeys(other.keys, keys),
  );
  if (unknownKey) {
    errors.keys = `There is no key called "${unknownKey}" on this layout`;
  } else if (heldKeys.includes(input.lastKey)) {
    errors.keys = `"${input.lastKey}" is already the last key. List only the keys held before it`;
  } else if (new Set(keys).size < keys.length) {
    errors.keys = "The same key is listed twice";
  } else if (keys.length > MAX_KEYS) {
    errors.keys = `Hold at most ${MAX_KEYS - 1} keys`;
  } else if (duplicate) {
    errors.keys = `A keybind on "${getDisplayKey(duplicate)}" already uses these keys. Add a line to its description instead`;
  }
  if (data.description.length === 0) errors.description = "Add a description";

  const parsed = ShortcutSchema.safeParse(data);
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      errors[issue.path[0] as keyof FieldErrors] ??= issue.message;
    }
  }

  return Object.keys(errors).length > 0
    ? { success: false, errors }
    : { success: true, data };
}
