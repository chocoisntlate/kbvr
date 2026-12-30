"use client";

import Link from "next/link";
import {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type RefObject,
} from "react";
import { ActionList } from "../diagram/ActionList";
import { getDisplayKey, getKeyLabels, haveSameKeys } from "../diagram/shortcut";
import {
  useKeyboardContent,
  useKeyboardUI,
  usePressedKeys,
} from "../keyboard/KeyboardContext";
import { useFocusShortcut } from "../ui/useFocusShortcut";
import { moveInColumns } from "./moveInColumns";
import { searchShortcuts, type ShortcutGroup } from "./searchShortcuts";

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

  usePackedColumns(listRef, groups, showModes);

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Enter" && activeIndex !== -1) {
      e.preventDefault();
      pin(activeIndex);
      return;
    }

    if (
      e.key !== "ArrowDown" &&
      e.key !== "ArrowUp" &&
      e.key !== "ArrowRight" &&
      e.key !== "ArrowLeft"
    ) {
      return;
    }
    if (groups.length === 0) return;
    // Until a result is picked, left and right move the text cursor.
    if (activeIndex === -1 && /Left|Right/.test(e.key)) return;

    e.preventDefault();
    const items = [...listRef.current!.children] as HTMLElement[];
    const next =
      activeIndex === -1
        ? 0
        : moveInColumns(
            items.map(({ offsetLeft, offsetTop }) => ({
              left: offsetLeft,
              top: offsetTop,
            })),
            activeIndex,
            e.key,
          );
    preview(next);
    items[next].scrollIntoView({ block: "nearest" });
  };

  return (
    <section
      aria-label="Shortcuts"
      className="flex flex-col gap-2 rounded bg-panel px-3.5 py-3 lg:min-h-60 lg:flex-1"
    >
      <div className="flex items-center gap-3">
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
          className="min-w-0 flex-1 rounded bg-soft px-2.5 py-1.5 placeholder:text-mute"
        />
        <span role="status" className="text-mute">
          {groups.length} {query.trim() ? "result" : "shortcut"}
          {groups.length !== 1 && "s"}
        </span>
      </div>

      {groups.length === 0 && (
        <p className="px-1.5 text-mute">
          {query.trim() ? (
            "No shortcuts found"
          ) : (
            <>
              No shortcuts yet. Click a key to add one, or{" "}
              <Link href="/ai" className="font-medium text-accent underline">
                make the diagram with AI
              </Link>
              .
            </>
          )}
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
          className="grid grid-cols-[repeat(auto-fill,minmax(min(200px,100%),1fr))] content-start items-start gap-x-4 lg:absolute lg:inset-0 lg:overflow-y-auto lg:[scrollbar-gutter:stable]"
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
                className={`cursor-pointer rounded px-1.5 py-1 text-[13.5px] wrap-anywhere ${
                  isPinned
                    ? "bg-selected text-selected-ink"
                    : index === activeIndex
                      ? "bg-bound text-bound-ink"
                      : ""
                }`}
              >
                <p
                  className={`font-semibold ${
                    isPinned || index === activeIndex ? "" : "text-accent"
                  }`}
                >
                  {combo}
                </p>
                <ActionList
                  shortcuts={shortcuts}
                  showModes={showModes}
                  highlight={query.trim()}
                />
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

const ROW_HEIGHT = 4;
const GAP = 8;

/**
 * Packs the columns, so that a tall item leaves no empty space beside it: rows
 * become a few pixels high and every item spans as many as it needs. The grid
 * then puts each next item in the column with the most room.
 */
function usePackedColumns(
  listRef: RefObject<HTMLUListElement | null>,
  groups: ShortcutGroup[],
  showModes: boolean,
) {
  useLayoutEffect(() => {
    const list = listRef.current!;
    const items = [...list.children] as HTMLElement[];

    const pack = () => {
      // All reads before all writes, so the browser lays out only once.
      const heights = items.map((item) => item.offsetHeight + GAP);
      list.style.gridAutoRows = `${ROW_HEIGHT}px`;
      items.forEach((item, i) => {
        item.style.gridRowEnd = `span ${Math.ceil(heights[i] / ROW_HEIGHT)}`;
      });
    };

    // Right away, or new items would overlap for a moment.
    pack();
    // Text wraps differently in another width.
    const observer = new ResizeObserver(pack);
    observer.observe(list);
    // The fallback font can wrap differently too.
    document.fonts.addEventListener("loadingdone", pack);
    return () => {
      observer.disconnect();
      document.fonts.removeEventListener("loadingdone", pack);
    };
  }, [listRef, groups, showModes]);
}
