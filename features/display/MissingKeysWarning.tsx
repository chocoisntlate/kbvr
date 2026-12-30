"use client";

import { useMemo } from "react";
import { getMissingKeyIds } from "../diagram/layoutMatch";
import { useKeyboardContent } from "../keyboard/KeyboardContext";

/** Warns when the layout that is showing lacks keys that the diagram uses. */
export function MissingKeysWarning() {
  const { keyDiagram, keyLayout } = useKeyboardContent();
  const missingKeyIds = useMemo(
    () => getMissingKeyIds(keyDiagram, keyLayout),
    [keyDiagram, keyLayout],
  );

  if (missingKeyIds.length === 0) return null;

  return (
    <p className="rounded bg-amber-100 px-2.5 py-1.5 wrap-anywhere text-amber-900 dark:bg-amber-950 dark:text-amber-200">
      This diagram uses keys that this layout doesn&apos;t have:{" "}
      {missingKeyIds.join(", ")}
    </p>
  );
}
