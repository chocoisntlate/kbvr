import { Shortcut, ShortcutSchema } from "../spec/diagramSchema";
import { Layout } from "../spec/layoutSchema";

/** A shortcut as the text in the key panel's form. */
export type EditableShortcut = {
  keys: string; // e.g. "Ctrl + Shift + T"; the last key completes the shortcut
  description: string; // one action per line
  tags: string; // comma separated, so a tag can contain spaces
  mode: string; // empty for no mode
};

export type FieldErrors = Partial<Record<keyof EditableShortcut, string>>;

export type ValidationResult =
  | { success: true; data: Shortcut }
  | { success: false; errors: FieldErrors };

/** Key ID → label. */
export type KeyLabels = Map<string, string>;

const MAX_KEYS = 5;

export function getKeyLabels(layout: Layout): KeyLabels {
  return new Map(
    layout.rows.flat().flatMap(({ id, label }) => (id ? [[id, label]] : [])),
  );
}

export function getValidKeyIds(layout: Layout): Set<string> {
  return new Set(getKeyLabels(layout).keys());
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

export function toEditable(
  shortcut: Shortcut,
  labels: KeyLabels,
): EditableShortcut {
  return {
    // A label that would read back as another key ("Shift" on the right) is
    // written as the key's ID instead.
    keys: shortcut.keys
      .map((key) => {
        const label = labels.get(key);
        return label && findKey(label, labels) === key ? label : key;
      })
      .join(" + "),
    description: shortcut.description.join("\n"),
    tags: shortcut.tags?.join(", ") ?? "",
    mode: shortcut.mode ?? "",
  };
}

const splitList = (text: string, separator: string) =>
  text
    .split(separator)
    .map((item) => item.trim())
    .filter(Boolean);

export function validateShortcut(
  input: EditableShortcut,
  labels: KeyLabels,
  otherShortcuts: Shortcut[],
): ValidationResult {
  const keys = parseKeys(input.keys, labels);
  const tags = splitList(input.tags, ",");
  const data: Shortcut = {
    keys,
    description: splitList(input.description, "\n"),
    tags: tags.length > 0 ? tags : undefined,
    mode: input.mode || undefined,
  };
  const errors: FieldErrors = {};

  const unknownKey = keys.find((key) => !labels.has(key));
  if (keys.length === 0) {
    errors.keys = "Add at least one key";
  } else if (unknownKey) {
    errors.keys = `There is no key called "${unknownKey}" on this layout`;
  } else if (new Set(keys).size < keys.length) {
    errors.keys = "The same key is listed twice";
  } else if (keys.length > MAX_KEYS) {
    errors.keys = `Use at most ${MAX_KEYS} keys`;
  } else if (
    otherShortcuts.some(
      (other) => other.mode === data.mode && haveSameKeys(other.keys, keys),
    )
  ) {
    errors.keys =
      "Another keybind already uses these keys. Add a line to its description instead";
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
