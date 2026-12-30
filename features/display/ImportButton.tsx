"use client";

import { useRef } from "react";
import { Button } from "@/features/ui/Button";
import { FileInput } from "@/features/ui/FileInput";
import { useKeyboardContent } from "../keyboard/KeyboardContext";
import { DiagramSchema } from "../spec/diagramSchema";
import { importJsonFile } from "./importExportUtil";
import type { AskFirst } from "./useUnsavedChangesGuard";

export function ImportButton({
  askFirst,
  onImportError,
}: {
  askFirst: AskFirst;
  /** Called with a message when an import fails, and with null when one succeeds. */
  onImportError: (message: string | null) => void;
}) {
  const { setKeyDiagram, setSavedDiagram, setCurrentDiagramMeta, showLayout } =
    useKeyboardContent();
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <>
      <Button onClick={() => askFirst(() => inputRef.current?.click())}>
        Import
      </Button>
      <FileInput
        inputRef={inputRef}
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
    </>
  );
}
