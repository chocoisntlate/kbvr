"use client";

import { useEffect } from "react";
import type { RefObject } from "react";
import { isTypingTarget } from "./isTypingTarget";

/** Pressing the key (S, for search boxes) jumps to the field; Escape leaves it. */
export function useFocusShortcut(
  inputRef: RefObject<HTMLInputElement | HTMLTextAreaElement | null>,
  key = "s",
) {
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (document.activeElement === inputRef.current) {
          inputRef.current?.blur();
        }
        return;
      }

      if (
        e.key.toLowerCase() === key &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !isTypingTarget(document.activeElement)
      ) {
        e.preventDefault();
        const end = inputRef.current?.value.length ?? 0;
        inputRef.current?.setSelectionRange(end, end);
        inputRef.current?.focus();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [inputRef, key]);
}
