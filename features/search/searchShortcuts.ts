import { formatKeys, getDisplayKey, type KeyLabels } from "../diagram/shortcut";
import type { Diagram, Shortcut } from "../spec/diagramSchema";

/** Shortcuts pressed with the same keys, which the list shows as one block. */
export type ShortcutGroup = {
  id: string;
  /** The keys by their labels, e.g. "Ctrl + T". */
  combo: string;
  shortcuts: Shortcut[];
};

export function searchShortcuts(
  diagram: Diagram,
  labels: KeyLabels,
  query: string,
  activeMode: string | null,
): ShortcutGroup[] {
  const groups = new Map<string, ShortcutGroup>();
  for (const shortcut of diagram.shortcuts) {
    if (activeMode !== null && shortcut.mode !== activeMode) continue;

    // The order of the held keys doesn't matter, but which key is last does.
    const id =
      [...shortcut.keys].sort().join(" ") + `|${getDisplayKey(shortcut)}`;
    const group = groups.get(id);
    if (group) group.shortcuts.push(shortcut);
    else {
      const combo = formatKeys(shortcut.keys, labels);
      groups.set(id, { id, combo, shortcuts: [shortcut] });
    }
  }

  const term = query.trim().toLowerCase();
  return [...groups.values()].filter(({ combo, shortcuts }) =>
    [combo, ...shortcuts.flatMap(({ description }) => description)].some(
      (text) => text.toLowerCase().includes(term),
    ),
  );
}
