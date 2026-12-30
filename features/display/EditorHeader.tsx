"use client";

import { useEffect, useState } from "react";
import {
  useKeyboardContent,
  useKeyboardUI,
  usePressedKeys,
} from "../keyboard/KeyboardContext";
import { Button } from "../ui/Button";
import { KeyHint } from "../ui/KeyHint";
import { Notice } from "../ui/Notice";
import { isTypingTarget } from "../ui/isTypingTarget";
import { ExportButton } from "./ExportButton";
import { ImportButton } from "./ImportButton";
import { MissingKeysWarning } from "./MissingKeysWarning";
import { SaveButton } from "./SaveButton";
import { useUnsavedChangesGuard } from "./useUnsavedChangesGuard";

export function EditorHeader() {
  const { keyDiagram } = useKeyboardContent();
  const { isJsonEditorVisible, setJsonEditorVisible } = useKeyboardUI();
  const { setPressedKeys } = usePressedKeys();
  const { askFirst, dialog } = useUnsavedChangesGuard();
  const [isExpanded, setIsExpanded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (isTypingTarget(document.activeElement)) return;

      const key = e.key.toLowerCase();
      if (key === "j") setJsonEditorVisible((prev) => !prev);
      else if (key === "escape") setPressedKeys(new Set());
      else return;
      e.preventDefault();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [setJsonEditorVisible, setPressedKeys]);

  return (
    <header className="flex flex-col gap-2 rounded bg-panel px-3.5 py-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5">
        <div className="min-w-0 flex-[1_1_220px]">
          <h1 className="text-[21px] leading-tight font-semibold wrap-anywhere">
            {keyDiagram.name}
          </h1>
          {keyDiagram.description && (
            <button
              type="button"
              onClick={() => setIsExpanded((prev) => !prev)}
              aria-expanded={isExpanded}
              className={`text-left whitespace-pre-wrap text-mute ${
                isExpanded ? "" : "line-clamp-2"
              }`}
            >
              {keyDiagram.description}
            </button>
          )}
        </div>

        <div className="hidden flex-wrap items-center gap-1.5 lg:flex">
          <Button
            className="mr-2"
            tone={isJsonEditorVisible ? "primary" : "neutral"}
            aria-pressed={isJsonEditorVisible}
            onClick={() => setJsonEditorVisible((prev) => !prev)}
          >
            JSON<KeyHint>J</KeyHint>
          </Button>
          <Button onClick={() => setPressedKeys(new Set())}>
            Reset keys<KeyHint>Esc</KeyHint>
          </Button>
          <ImportButton askFirst={askFirst} onImportError={setError} />
          <ExportButton />
          <SaveButton askFirst={askFirst} onSaveError={setError} />
        </div>
      </div>

      {error && (
        <Notice text={error} isError onDismiss={() => setError(null)} />
      )}
      <MissingKeysWarning />
      {dialog}
    </header>
  );
}
