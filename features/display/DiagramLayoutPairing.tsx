"use client";

import { useLayoutPairing } from "./useLayoutPairing";

export function DiagramLayoutPairing() {
  const { intendedLayout, isMatched, mismatch } = useLayoutPairing();

  if (mismatch.count === 0 && (!intendedLayout || isMatched)) return null;

  return (
    <div className="flex flex-col gap-2">
      {mismatch.count > 0 && (
        <div className="rounded bg-amber-100 px-2.5 py-1.5 text-amber-900 dark:bg-amber-950 dark:text-amber-200">
          Key IDs without a match:{" "}
          {mismatch.missingKeyIds.map((id) => `'${id}'`).join(", ")}
        </div>
      )}

      {intendedLayout && !isMatched && (
        <div className="rounded bg-amber-100 px-2.5 py-1.5 text-amber-900 dark:bg-amber-950 dark:text-amber-200">
          Loaded diagram is intended for layout &quot;{intendedLayout.name}
          &quot; - Fingerprint of current layout key set does not match.
        </div>
      )}
    </div>
  );
}
