"use client";

import { MenuButton } from "@/features/ui/MenuButton";
import { useKeyboardContent } from "../keyboard/KeyboardContext";
import { exportJson } from "./importExportUtil";

export function ExportMenuButton() {
  const { keyDiagram, keyLayout } = useKeyboardContent();

  return (
    <MenuButton
      label="Export"
      items={[
        {
          label: "Diagram",
          onSelect: () => exportJson(keyDiagram.name, keyDiagram, "keydiagram"),
        },
        {
          label: "Layout",
          onSelect: () => exportJson(keyLayout.name, keyLayout, "keylayout"),
        },
      ]}
    />
  );
}
