import type { Shortcut } from "../spec/diagramSchema";

export type ModeActions = { mode: string | undefined; actions: string[] };

/** The actions of shortcuts that share keys, one group per mode. */
export function groupActionsByMode(shortcuts: Shortcut[]): ModeActions[] {
  const groups = new Map<string | undefined, string[]>();
  for (const { mode, description } of shortcuts) {
    groups.set(mode, [...(groups.get(mode) ?? []), ...description]);
  }
  return [...groups].map(([mode, actions]) => ({ mode, actions }));
}
