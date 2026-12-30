"use client";

import { useRef, type RefObject } from "react";
import { MenuButton } from "@/features/ui/MenuButton";
import { useKeyboardContent } from "../keyboard/KeyboardContext";
import { DiagramSchema, MAX_LAYOUTS } from "../spec/diagramSchema";
import { LayoutSchema } from "../spec/layoutSchema";
import { importJsonFile } from "./importExportUtil";
import type { AskFirst } from "./useUnsavedChangesGuard";

export function ImportMenuButton({
  askFirst,
  onImportError,
}: {
  askFirst: AskFirst;
  /** Called with a message when an import fails, and with null when one succeeds. */
  onImportError: (message: string | null) => void;
}) {
  const {
    keyDiagram,
    setKeyDiagram,
    setSavedDiagram,
    setCurrentDiagramMeta,
    showLayout,
    addLayout,
  } = useKeyboardContent();
  const diagramInputRef = useRef<HTMLInputElement>(null);
  const layoutInputRef = useRef<HTMLInputElement>(null);

  return (
    <>
      <MenuButton
        label="Import"
        items={[
          {
            label: "Diagram",
            onSelect: () => askFirst(() => diagramInputRef.current?.click()),
          },
          {
            label: "Layout",
            onSelect: () => layoutInputRef.current?.click(),
          },
        ]}
      />

      <FileInput
        inputRef={diagramInputRef}
        label="Diagram file"
        onFile={(file) =>
          importJsonFile({
            file,
            kind: "diagram",
            schema: DiagramSchema,
            onLoad: (data) => {
              setKeyDiagram(data);
              setSavedDiagram(data);
              // No longer the open post, so Save must not overwrite it.
              setCurrentDiagramMeta(null);
              showLayout(0);
              onImportError(null);
            },
            onError: onImportError,
          })
        }
      />
      <FileInput
        inputRef={layoutInputRef}
        label="Layout file"
        onFile={(file) =>
          importJsonFile({
            file,
            kind: "layout",
            schema: LayoutSchema,
            onLoad: (data) => {
              if ((keyDiagram.layouts?.length ?? 0) >= MAX_LAYOUTS) {
                onImportError(
                  `A diagram can have at most ${MAX_LAYOUTS} layouts.`,
                );
                return;
              }
              addLayout(data);
              onImportError(null);
            },
            onError: onImportError,
          })
        }
      />
    </>
  );
}

function FileInput({
  inputRef,
  label,
  onFile,
}: {
  inputRef: RefObject<HTMLInputElement | null>;
  label: string;
  onFile: (file: File) => void;
}) {
  return (
    <input
      ref={inputRef}
      type="file"
      accept=".json,application/json"
      aria-label={label}
      className="hidden"
      onChange={(e) => {
        const file = e.target.files?.[0];
        if (file) onFile(file);
        e.target.value = ""; // so that the same file can be picked again
      }}
    />
  );
}
