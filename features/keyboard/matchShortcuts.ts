import { Shortcut } from "../spec/diagramSchema";
import { getDisplayKey } from "../diagram/shortcut";

function isMatch(candidate: Shortcut, pressedKeys: Set<string>): boolean {
  const matches = [...pressedKeys].filter((k) => candidate.keys.includes(k));

  if (
    pressedKeys.size === candidate.keys.length &&
    matches.length === candidate.keys.length
  ) {
    return true;
  }

  return (
    matches.length === candidate.keys.length - 1 &&
    pressedKeys.size === matches.length &&
    !matches.includes(getDisplayKey(candidate))
  );
}

/**
 * The candidates that the held keys complete, or are one key short of. In
 * "All modes" several can match: they are genuine conflicts, so all count.
 */
export function getMatchingShortcuts(
  candidates: Shortcut[],
  pressedKeys: Set<string>,
): Shortcut[] {
  return candidates.filter((candidate) => isMatch(candidate, pressedKeys));
}
