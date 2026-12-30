"use client";

import { Button } from "@/features/ui/Button";
import { useKeyboardContent } from "../keyboard/KeyboardContext";
import { exportJson } from "./importExportUtil";

export function ExportButton() {
  const { keyDiagram } = useKeyboardContent();

  return (
    <Button
      onClick={() => exportJson(keyDiagram.name, keyDiagram, "keydiagram")}
    >
      Export
    </Button>
  );
}
