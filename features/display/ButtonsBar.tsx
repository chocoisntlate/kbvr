"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  useKeyboardContent,
  useKeyboardUI,
  usePressedKeys,
} from "../keyboard/KeyboardContext";
import { HoverTooltip } from "../keyboard/HoverTooltip";
import { Button } from "../ui/Button";
import { Dropdown } from "../ui/Dropdown";
import { SaveMenuButton } from "./SaveMenuButton";
import { ImportMenuButton } from "./ImportMenuButton";
import { ExportMenuButton } from "./ExportMenuButton";
import { MatchToLayoutButton } from "./MatchToLayoutButton";
import { isTypingTarget } from "../ui/isTypingTarget";
import { useMatchKeyboardWidth } from "../keyboard/useMatchKeyboardWidth";

export default function ButtonsBar() {
  const { keyDiagram } = useKeyboardContent();
  const {
    setInspectMode,
    isInspectMode,
    isSearchVisible,
    setSearchVisible,
    isJsonEditorVisible,
    setJsonEditorVisible,
    activeMode,
    setActiveMode,
  } = useKeyboardUI();
  const { setPressedKeys } = usePressedKeys();
  const matchKeyboardWidth = useMatchKeyboardWidth();

  const [isModeMenuOpen, setIsModeMenuOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const modeTriggerRef = useRef<HTMLButtonElement>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const declaredModes = keyDiagram.modes;

  const modeItems = useMemo(
    () => [
      { label: "All modes", value: null as string | null },
      ...(declaredModes ?? []).map((mode) => ({ label: mode, value: mode })),
    ],
    [declaredModes],
  );

  useEffect(() => {
    if (activeMode !== null && !declaredModes?.includes(activeMode)) {
      setActiveMode(null);
    }
  }, [declaredModes, activeMode, setActiveMode]);

  const [prevInspectMode, setPrevInspectMode] = useState(isInspectMode);
  if (isInspectMode !== prevInspectMode) {
    setPrevInspectMode(isInspectMode);
    if (isInspectMode) setIsModeMenuOpen(false);
  }

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (isTypingTarget(document.activeElement)) return;

      const key = e.key.toLowerCase();

      // toggles Inspect mode itself, so it must work regardless of isInspectMode
      if (key === "i") {
        e.preventDefault();
        setInspectMode((prev) => !prev);
        return;
      }

      // toggles the JSON editor's own visibility, independent of inspect mode
      if (key === "j") {
        e.preventDefault();
        setJsonEditorVisible((prev) => !prev);
        return;
      }

      if (isInspectMode) return;

      if (isModeMenuOpen) {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          setHighlightedIndex((prev) => (prev + 1) % modeItems.length);
          return;
        }
        if (e.key === "ArrowUp") {
          e.preventDefault();
          setHighlightedIndex(
            (prev) => (prev - 1 + modeItems.length) % modeItems.length,
          );
          return;
        }
        if (e.key === "Enter") {
          e.preventDefault();
          setActiveMode(modeItems[highlightedIndex].value);
          setIsModeMenuOpen(false);
          return;
        }
        if (e.key === "Escape") {
          e.preventDefault();
          setIsModeMenuOpen(false);
          return;
        }
      }

      if (e.key === "Escape") {
        setPressedKeys(new Set());
        return;
      }

      if (key === "m") {
        e.preventDefault();
        const currentIndex = modeItems.findIndex(
          (item) => item.value === activeMode,
        );
        setHighlightedIndex(currentIndex === -1 ? 0 : currentIndex);
        setIsModeMenuOpen(true);
        modeTriggerRef.current?.focus();
        return;
      }

      if (key === "/") {
        e.preventDefault();
        setSearchVisible((prev) => !prev);
        return;
      }

      if (e.key >= "0" && e.key <= "9") {
        e.preventDefault();
        setIsModeMenuOpen(false);
        if (e.key === "0") {
          setActiveMode(null);
        } else {
          const mode = declaredModes?.[Number(e.key) - 1];
          if (mode) setActiveMode(mode);
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    isInspectMode,
    isModeMenuOpen,
    highlightedIndex,
    modeItems,
    activeMode,
    declaredModes,
    setInspectMode,
    setActiveMode,
    setSearchVisible,
    setJsonEditorVisible,
    setPressedKeys,
  ]);

  return (
    <div
      className={`hidden lg:flex flex-wrap items-center justify-between gap-2 gap-y-2 my-2 ${matchKeyboardWidth.className}`}
      style={{
        background: "none",
        minHeight: 0,
        // the keyboard has a minimum size and scrolls inside its own box on
        // narrow screens; the bar has no such box, so it must wrap instead of
        // dragging the whole page into horizontal scroll
        ...matchKeyboardWidth.style,
      }}
    >
      <div className="inline-flex flex-wrap items-center gap-2">
        <Button
          size="md"
          className="relative"
          onClick={() => setInspectMode((prev) => !prev)}
          aria-pressed={isInspectMode}
        >
          {isInspectMode ? "Exit Inspection" : "Inspect Keys"}
          <HoverTooltip>Press I to toggle</HoverTooltip>
        </Button>
        <Button
          size="md"
          className="relative"
          onClick={() => setJsonEditorVisible((prev) => !prev)}
          aria-pressed={isJsonEditorVisible}
        >
          {isJsonEditorVisible ? "Hide JSON" : "Show JSON"}
          <HoverTooltip>Press J to toggle</HoverTooltip>
        </Button>
        <Button
          size="md"
          className="relative"
          onClick={() => setSearchVisible((prev) => !prev)}
          aria-pressed={isSearchVisible}
        >
          {isSearchVisible ? "Hide Search" : "Show Search"}
          <HoverTooltip>Press / to toggle</HoverTooltip>
        </Button>
        <Button
          size="md"
          className="relative"
          onClick={() => setPressedKeys(new Set())}
        >
          Reset Pressed Keys
          <HoverTooltip>Press Escape to reset</HoverTooltip>
        </Button>
        <div className="relative">
          <Button
            ref={modeTriggerRef}
            size="md"
            className="relative"
            onClick={() =>
              setIsModeMenuOpen((prev) => {
                const next = !prev;
                if (next) {
                  const currentIndex = modeItems.findIndex(
                    (item) => item.value === activeMode,
                  );
                  setHighlightedIndex(currentIndex === -1 ? 0 : currentIndex);
                }
                return next;
              })
            }
            aria-haspopup="listbox"
            aria-expanded={isModeMenuOpen}
          >
            {activeMode ?? "All modes"}
            <span className="ml-1 opacity-60">▾</span>
            <HoverTooltip>Press M to open • 0-9 to jump directly</HoverTooltip>
          </Button>

          <Dropdown
            items={modeItems}
            value={activeMode}
            onChange={setActiveMode}
            isOpen={isModeMenuOpen}
            onOpenChange={setIsModeMenuOpen}
            highlightedIndex={highlightedIndex}
            onHighlightChange={setHighlightedIndex}
            triggerRef={modeTriggerRef}
            renderBadge={(index) => (index <= 9 ? index : null)}
          />
        </div>
      </div>

      <div className="inline-flex flex-wrap items-center gap-2">
        <SaveMenuButton onSaveError={setFileError} />
        <ImportMenuButton onImportError={setFileError} />
        <ExportMenuButton />
        <MatchToLayoutButton />
      </div>

      {/* In the page flow (full width, own line), so it never covers the
          keyboard or search box. */}
      {fileError && (
        <div
          role="alert"
          className="flex w-full items-start justify-between gap-2 rounded-md border border-red-300 px-3 py-2 text-[11px] text-red-600 dark:border-red-800 dark:text-red-400"
        >
          <span>{fileError}</span>
          <button
            type="button"
            onClick={() => setFileError(null)}
            aria-label="Dismiss"
            className="shrink-0 leading-none opacity-70 hover:opacity-100"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}
