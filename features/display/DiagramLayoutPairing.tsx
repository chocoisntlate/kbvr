"use client";

import { Button } from "../ui/Button";
import { useLayoutPairing } from "./useLayoutPairing";

/** Warns when the diagram doesn't fit the layout that is showing. */
export function DiagramLayoutPairing() {
  const { intendedLayout, isMatched, mismatch, match } = useLayoutPairing();
  const isOtherLayout = !!intendedLayout && !isMatched;

  if (mismatch.count === 0 && !isOtherLayout) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded bg-amber-100 px-2.5 py-1.5 text-amber-900 dark:bg-amber-950 dark:text-amber-200">
      <div className="min-w-0 flex-[1_1_220px] wrap-anywhere">
        {isOtherLayout && (
          <p>
            This diagram was made for the layout &quot;{intendedLayout.name}
            &quot;, which has different keys.
          </p>
        )}
        {mismatch.count > 0 && (
          <p>
            This diagram uses keys that this layout doesn&apos;t have:{" "}
            {mismatch.missingKeyIds.join(", ")}
          </p>
        )}
      </div>
      {!isMatched && <Button onClick={match}>Match to layout</Button>}
    </div>
  );
}
