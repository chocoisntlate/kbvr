"use client";

import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import { ActionList } from "../diagram/ActionList";
import { getDisplayKey, getKeyLabels, haveSameKeys } from "../diagram/shortcut";
import {
  useKeyboardContent,
  useKeyboardUI,
  usePressedKeys,
} from "../keyboard/KeyboardContext";
import { useFocusShortcut } from "../ui/useFocusShortcut";
import { searchShortcuts } from "./searchShortcuts";

export function ShortcutList() {
  const { keyDiagram, keyLayout } = useKeyboardContent();
  const { activeMode } = useKeyboardUI();
  const { pressedKeys, setPressedKeys, setPreviewKeys } = usePressedKeys();
  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  useFocusShortcut(inputRef);

  const labels = useMemo(() => getKeyLabels(keyLayout), [keyLayout]);
  const groups = useMemo(
    () => searchShortcuts(keyDiagram, labels, query, activeMode),
    [keyDiagram, labels, query, activeMode],
  );
  const showModes = activeMode === null && !!keyDiagram.modes?.length;
  const activeIndex = groups.findIndex(({ id }) => id === activeId);
  const selectedKey = [...pressedKeys].at(-1);

  const getKeys = (index: number) => new Set(groups[index].shortcuts[0].keys);
  const preview = (index: number | null) => {
    setActiveId(index === null ? null : groups[index].id);
    setPreviewKeys(index === null ? null : getKeys(index));
  };
  const pin = (index: number) => {
    setPressedKeys(getKeys(index));
    preview(null);
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Enter" && activeIndex !== -1) {
      e.preventDefault();
      pin(activeIndex);
      return;
    }

    const columns = getComputedStyle(
      listRef.current!,
    ).gridTemplateColumns.split(" ").length;
    const step = {
      ArrowDown: columns,
      ArrowUp: -columns,
      ArrowRight: 1,
      ArrowLeft: -1,
    }[e.key];
    if (!step || groups.length === 0) return;
    // Until a result is picked, left and right move the text cursor.
    if (activeIndex === -1 && /Left|Right/.test(e.key)) return;

    e.preventDefault();
    const next = activeIndex === -1 ? 0 : activeIndex + step;
    if (next < 0 || next >= groups.length) return;
    preview(next);
    listRef.current!.children[next].scrollIntoView({ block: "nearest" });
  };

  return (
    <section
      aria-label="Shortcuts"
      className="flex flex-col gap-2 rounded bg-panel px-3.5 py-3 lg:min-h-60 lg:flex-1"
    >
      <input
        ref={inputRef}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          preview(null);
        }}
        onKeyDown={handleKeyDown}
        onBlur={() => preview(null)}
        role="combobox"
        aria-expanded
        aria-controls="shortcut-list"
        aria-activedescendant={
          activeIndex === -1 ? undefined : `shortcut-${activeIndex}`
        }
        aria-label="Search shortcuts"
        autoComplete="off"
        placeholder="Search shortcuts (S)"
        className="w-full rounded bg-soft px-2.5 py-1.5 placeholder:text-mute"
      />

      {groups.length === 0 && (
        <p className="px-1.5 text-mute">
          {query.trim()
            ? "No shortcuts found"
            : "No shortcuts yet. Click a key to add one."}
        </p>
      )}

      {/* The list scrolls inside the space that is left, so it must not add
          to the height of the page. */}
      <div className="relative flex-1">
        <ul
          ref={listRef}
          id="shortcut-list"
          role="listbox"
          aria-label="Shortcuts"
          className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] content-start gap-x-4 gap-y-0.5 lg:absolute lg:inset-0 lg:overflow-y-auto"
          // Keeps the search box focused, so the arrow keys go on working.
          onMouseDown={(e) => e.preventDefault()}
          onMouseLeave={() => preview(null)}
        >
          {groups.map(({ id, combo, shortcuts }, index) => {
            const isPinned =
              getDisplayKey(shortcuts[0]) === selectedKey &&
              haveSameKeys(shortcuts[0].keys, pressedKeys);
            return (
              <li
                key={id}
                id={`shortcut-${index}`}
                role="option"
                aria-selected={isPinned}
                onMouseEnter={() => preview(index)}
                onClick={() => pin(index)}
                className={`flex cursor-pointer items-start justify-between gap-2.5 rounded px-1.5 py-1 text-[13.5px] ${
                  isPinned
                    ? "bg-selected text-selected-ink"
                    : index === activeIndex
                      ? "bg-bound text-bound-ink"
                      : ""
                }`}
              >
                <div className="min-w-0 wrap-anywhere">
                  <ActionList
                    shortcuts={shortcuts}
                    showModes={showModes}
                    highlight={query.trim()}
                  />
                </div>
                <span
                  className={`shrink-0 font-semibold ${
                    isPinned || index === activeIndex ? "" : "text-accent"
                  }`}
                >
                  {combo}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
