"use client";

import { useEffect } from "react";
import { Button } from "../ui/Button";
import { KeyHint } from "../ui/KeyHint";
import { isTypingTarget } from "../ui/isTypingTarget";
import { useKeyboardContent, useKeyboardUI } from "./KeyboardContext";

/** Picks which mode's shortcuts are shown; only for diagrams with modes. */
export function ModeTabs() {
  const { modes } = useKeyboardContent().keyDiagram;
  const { activeMode, setActiveMode } = useKeyboardUI();

  // Editing the diagram can remove the mode that is showing.
  useEffect(() => {
    if (activeMode !== null && !modes?.includes(activeMode)) {
      setActiveMode(null);
    }
  }, [modes, activeMode, setActiveMode]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (!/^[0-9]$/.test(e.key) || isTypingTarget(document.activeElement)) {
        return;
      }
      const mode = e.key === "0" ? null : modes?.[Number(e.key) - 1];
      if (mode !== undefined) setActiveMode(mode);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [modes, setActiveMode]);

  if (!modes?.length) return null;

  return (
    <div
      role="group"
      aria-label="Mode"
      className="mb-2.5 flex flex-wrap gap-1.5"
    >
      {[null, ...modes].map((mode, i) => (
        <Button
          key={i}
          tone={mode === activeMode ? "primary" : "neutral"}
          aria-pressed={mode === activeMode}
          onClick={() => setActiveMode(mode)}
        >
          <span className="inline-block first-letter:uppercase">
            {mode ?? "All modes"}
          </span>
          {i <= 9 && <KeyHint>{i}</KeyHint>}
        </Button>
      ))}
    </div>
  );
}
