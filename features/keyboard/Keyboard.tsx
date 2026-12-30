"use client";

import { useMemo, type CSSProperties } from "react";
import { Shortcut } from "../spec/diagramSchema";
import { Key, keyWidth } from "./Key";
import {
  useKeyboardContent,
  useKeyboardUI,
  usePressedKeys,
} from "./KeyboardContext";
import { getMatchingShortcuts } from "./matchShortcuts";
import { getMouseRow } from "../diagram/mouseKeys";
import { getDisplayKey } from "../diagram/shortcut";

// Keys grow and shrink with the room the keyboard gets, down to a size that is
// still readable; below that the keyboard scrolls sideways.
const UNIT =
  "clamp(38px, (100cqw - 0.5px - (var(--columns) - 1) * var(--gap)) / var(--columns), 72px)";

export function Keyboard() {
  const { keyDiagram, keyLayout } = useKeyboardContent();
  const { activeMode } = useKeyboardUI();
  const { pressedKeys, setPressedKeys, previewKeys } = usePressedKeys();
  const shownKeys = previewKeys ?? pressedKeys;
  const selectedKey = [...shownKeys].at(-1);

  const mouseRow = getMouseRow(keyDiagram, keyLayout, shownKeys);
  const rows =
    mouseRow.length > 0 ? [...keyLayout.rows, mouseRow] : keyLayout.rows;
  const columns = Math.max(
    ...rows.map((row) =>
      row.reduce((sum, key) => sum + (key.widthScale ?? 1), 0),
    ),
  );

  const shortcutsByKey = useMemo(() => {
    const map = new Map<string, Shortcut[]>();
    for (const shortcut of keyDiagram.shortcuts) {
      if (activeMode !== null && shortcut.mode !== activeMode) continue;
      const key = getDisplayKey(shortcut);
      map.set(key, [...(map.get(key) ?? []), shortcut]);
    }
    return map;
  }, [keyDiagram, activeMode]);

  const showModes = activeMode === null && !!keyDiagram.modes?.length;

  const toggleKey = (keyId: string) =>
    setPressedKeys((prev) => {
      const next = new Set(prev);
      if (!next.delete(keyId)) next.add(keyId);
      return next;
    });

  return (
    <div className="@container overflow-x-auto">
      <div
        className="mx-auto flex w-fit flex-col gap-(--gap)"
        style={
          {
            "--columns": columns,
            "--gap": "3px",
            "--unit": UNIT,
          } as CSSProperties
        }
      >
        {rows.map((row, rowIndex) => (
          <div
            key={rowIndex}
            className={`flex gap-(--gap) ${row === mouseRow ? "mt-2" : ""}`}
          >
            {row.map(({ id, label, widthScale = 1 }, keyIndex) =>
              id === null ? (
                <div
                  key={`gap-${keyIndex}`}
                  className="flex-none"
                  style={{ width: keyWidth(widthScale) }}
                />
              ) : (
                <Key
                  key={id}
                  label={label}
                  widthScale={widthScale}
                  shortcuts={getMatchingShortcuts(
                    shortcutsByKey.get(id) ?? [],
                    shownKeys,
                  )}
                  showModes={showModes}
                  isPressed={shownKeys.has(id)}
                  isSelected={id === selectedKey}
                  onPress={() => toggleKey(id)}
                />
              ),
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
