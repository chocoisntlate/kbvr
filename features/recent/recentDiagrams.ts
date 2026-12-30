import { z } from "zod";

const RecentDiagramsSchema = z.array(
  z.object({ id: z.string(), name: z.string(), shortcutCount: z.number() }),
);

export type RecentDiagram = z.infer<typeof RecentDiagramsSchema>[number];

const STORAGE_KEY = "kbvr:recent-diagrams";
// "storage" events only reach other tabs, so this one tells the current tab.
const CHANGE_EVENT = "kbvr:recent-diagrams-change";
const MAX_RECENT = 5;

/** Anything unreadable counts as an empty list: this is only a convenience. */
export function parseRecent(raw: string | null): RecentDiagram[] {
  if (!raw) return [];
  try {
    return RecentDiagramsSchema.catch([]).parse(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function withRecent(
  list: RecentDiagram[],
  opened: RecentDiagram,
): RecentDiagram[] {
  return [opened, ...list.filter(({ id }) => id !== opened.id)].slice(
    0,
    MAX_RECENT,
  );
}

export function readRecent(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null; // storage is blocked
  }
}

function writeRecent(list: RecentDiagram[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    return; // storage is blocked or full
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function rememberDiagram(opened: RecentDiagram) {
  writeRecent(withRecent(parseRecent(readRecent()), opened));
}

export function forgetDiagram(id: string) {
  writeRecent(parseRecent(readRecent()).filter((recent) => recent.id !== id));
}

export function forgetAllDiagrams() {
  writeRecent([]);
}

export function subscribeToRecent(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}
