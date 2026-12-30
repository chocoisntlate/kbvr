"use client";

import { useLinkStatus } from "next/link";
import { createPortal } from "react-dom";

/**
 * Put inside a Link: shows a bar at the top of the window while its page loads.
 * It lives in the body, so it stays visible when the menu around the link closes.
 */
export function LinkPending() {
  const { pending } = useLinkStatus();
  if (!pending) return null;

  return createPortal(
    // The delay keeps the bar from flashing when a page opens quickly.
    <div
      role="status"
      aria-label="Loading"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 opacity-100 transition-opacity delay-150 starting:opacity-0"
    >
      <div className="h-1 animate-pulse bg-accent motion-reduce:animate-none" />
    </div>,
    document.body,
  );
}
