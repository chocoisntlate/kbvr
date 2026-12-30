"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ActionList } from "../diagram/ActionList";
import {
  formatKeys,
  getDisplayKey,
  getKeyLabels,
  haveSameKeys,
  toEditable,
} from "../diagram/shortcut";
import {
  useKeyboardContent,
  useKeyboardUI,
  usePressedKeys,
} from "../keyboard/KeyboardContext";
import type { Shortcut } from "../spec/diagramSchema";
import { Button } from "../ui/Button";
import { CollapseButton } from "../ui/CollapseButton";
import { KeyHint } from "../ui/KeyHint";
import { isTypingTarget } from "../ui/isTypingTarget";
import { sidePanelClasses } from "../ui/sidePanelClasses";
import { KeybindForm } from "./KeybindForm";

/** Shows and edits the keybinds of the key that was clicked last. */
export function KeyPanel() {
  const { keyDiagram, setKeyDiagram, keyLayout } = useKeyboardContent();
  const { activeMode, setActiveMode, isJsonEditorVisible } = useKeyboardUI();
  const { pressedKeys, setPressedKeys } = usePressedKeys();
  const [isCollapsed, setIsCollapsed] = useState(false);
  // Which keybind to open when several use the held keys, one per mode.
  const [chosenIndex, setChosenIndex] = useState<number | null>(null);
  // Adding a keybind lasts until the held keys or the mode change.
  const [adding, setAdding] = useState<{
    keys: Set<string>;
    mode: string | null;
  } | null>(null);

  const addButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (isTypingTarget(document.activeElement)) return;
      // The button is only there when a keybind can be added.
      if (e.key.toLowerCase() !== "a" || !addButtonRef.current) return;
      e.preventDefault(); // or the "a" is typed into the new keybind
      addButtonRef.current.click();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const labels = useMemo(() => getKeyLabels(keyLayout), [keyLayout]);
  const { shortcuts, modes = [] } = keyDiagram;
  const selectedKey = [...pressedKeys].at(-1);
  const isAdding = adding?.keys === pressedKeys && adding.mode === activeMode;

  const ownKeybinds = shortcuts
    .map((shortcut, index) => ({ shortcut, index }))
    .filter(
      ({ shortcut }) =>
        getDisplayKey(shortcut) === selectedKey &&
        (activeMode === null || shortcut.mode === activeMode),
    );
  const matching = ownKeybinds.filter(({ shortcut }) =>
    haveSameKeys(shortcut.keys, pressedKeys),
  );
  const open = isAdding
    ? undefined
    : (matching.find(({ index }) => index === chosenIndex) ?? matching[0]);

  // The shortest combinations first, and those with the same keys together.
  const sortId = ({ shortcut: { keys } }: { shortcut: Shortcut }) =>
    `${keys.length} ${[...keys].sort().join(" ")}`;
  const sortedKeybinds = ownKeybinds.toSorted((a, b) =>
    sortId(a).localeCompare(sortId(b)),
  );

  const show = (keys: string[], index: number) => {
    setChosenIndex(index);
    setPressedKeys(new Set(keys));
    setAdding(null);
  };

  const apply = (next: Shortcut) => {
    const index = open?.index ?? shortcuts.length;
    setKeyDiagram(({ shortcuts, modes, ...rest }) => ({
      ...rest,
      modes:
        next.mode && !modes?.includes(next.mode)
          ? [...(modes ?? []), next.mode]
          : modes,
      shortcuts: shortcuts.toSpliced(index, 1, next),
    }));
    show(next.keys, index);
    // Otherwise the keybind would vanish from view while it is being edited.
    if (activeMode !== null && next.mode !== activeMode) {
      setActiveMode(next.mode ?? null);
    }
  };

  const remove = (index: number) =>
    setKeyDiagram(({ shortcuts, ...rest }) => ({
      ...rest,
      shortcuts: shortcuts.toSpliced(index, 1),
    }));

  if (isJsonEditorVisible) return null; // the JSON editor takes its place

  if (isCollapsed) {
    return (
      <aside aria-label="Selected key" className={`${sidePanelClasses} p-1`}>
        <CollapseButton
          label="Show key panel"
          direction="left"
          isExpanded={false}
          onClick={() => setIsCollapsed(false)}
        />
      </aside>
    );
  }

  return (
    <aside
      aria-label="Selected key"
      className={`${sidePanelClasses} w-67 overflow-y-auto px-3.5 py-3`}
      onKeyDown={(e) => {
        // The first Escape only leaves the field; the next resets the keys.
        if (e.key !== "Escape" || !isTypingTarget(document.activeElement)) {
          return;
        }
        e.stopPropagation();
        (document.activeElement as HTMLElement).blur();
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <h2
          className={`min-w-0 font-semibold wrap-anywhere ${
            selectedKey
              ? "text-[38px] leading-none"
              : "text-[21px] leading-tight"
          }`}
        >
          {selectedKey
            ? (labels.get(selectedKey) ?? selectedKey)
            : "No key selected"}
        </h2>
        <CollapseButton
          label="Hide key panel"
          direction="right"
          isExpanded
          onClick={() => setIsCollapsed(true)}
        />
      </div>

      {!selectedKey ? (
        <p className="mt-1.5 text-mute">
          Click a key to hold it down and see its keybinds here.
        </p>
      ) : (
        <>
          <p className="mt-1 wrap-anywhere text-mute">Key ID: {selectedKey}</p>
          <p className="text-mute">
            {ownKeybinds.length}{" "}
            {ownKeybinds.length === 1 ? "keybind" : "keybinds"}
            {pressedKeys.size > 1 &&
              `, holding ${formatKeys([...pressedKeys], labels)}`}
          </p>

          {(open || isAdding) && (
            <KeybindForm
              shortcut={open?.shortcut ?? null}
              initial={toEditable(
                open?.shortcut ?? {
                  // The held keys, unless they already have a keybind.
                  keys: matching.length > 0 ? [selectedKey] : [...pressedKeys],
                  description: [],
                  mode: activeMode ?? undefined,
                },
              )}
              labels={labels}
              modes={modes}
              otherShortcuts={shortcuts.filter((_, i) => i !== open?.index)}
              onApply={apply}
              onRemove={() => (open ? remove(open.index) : setAdding(null))}
            />
          )}

          {ownKeybinds.length > 0 && (
            <section className="mt-6">
              <h3 className="text-[17px] font-semibold wrap-anywhere">
                All keybinds on {labels.get(selectedKey) ?? selectedKey}
              </h3>
              <div className="-mx-2 mt-1 flex flex-col gap-1">
                {sortedKeybinds.map(({ shortcut, index }) => (
                  <button
                    key={index}
                    type="button"
                    aria-current={index === open?.index || undefined}
                    onClick={() => show(shortcut.keys, index)}
                    className={`rounded px-2 py-1.5 text-left wrap-anywhere ${
                      index === open?.index
                        ? "bg-selected text-selected-ink"
                        : "hover:bg-bound hover:text-bound-ink"
                    }`}
                  >
                    <span className="font-semibold">
                      {formatKeys(shortcut.keys, labels)}
                    </span>
                    <ActionList
                      shortcuts={[shortcut]}
                      showModes={activeMode === null && modes.length > 0}
                    />
                  </button>
                ))}
              </div>
            </section>
          )}

          {!isAdding && (
            <div className="mt-auto pt-3.5">
              <Button
                ref={addButtonRef}
                className="w-full"
                onClick={() =>
                  setAdding({ keys: pressedKeys, mode: activeMode })
                }
              >
                Add keybind to {labels.get(selectedKey) ?? selectedKey}
                <KeyHint>(A)</KeyHint>
              </Button>
            </div>
          )}
        </>
      )}
    </aside>
  );
}
