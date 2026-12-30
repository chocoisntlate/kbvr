"use client";

import { useState } from "react";
import { MAX_LAYOUTS } from "../spec/diagramSchema";
import { MenuButton } from "../ui/MenuButton";
import { AddLayoutDialog } from "./AddLayoutDialog";
import { useKeyboardContent } from "./KeyboardContext";

/** Picks which of the diagram's layouts is shown, and adds or removes one. */
export function LayoutMenu() {
  const {
    keyDiagram,
    keyLayout,
    layoutIndex,
    showLayout,
    addLayout,
    removeLayout,
  } = useKeyboardContent();
  const [isAdding, setIsAdding] = useState(false);
  const { layouts = [] } = keyDiagram;

  return (
    <>
      <MenuButton
        label={`Layout: ${keyLayout.name}`}
        items={[
          ...layouts.map(({ name }, index) => ({
            label: name,
            isCurrent: index === layoutIndex,
            onSelect: () => showLayout(index),
          })),
          {
            label: "Add layout…",
            startsGroup: layouts.length > 0,
            onSelect: () => setIsAdding(true),
            disabled: layouts.length >= MAX_LAYOUTS,
          },
          ...(layouts.length > 0
            ? [{ label: "Remove this layout", onSelect: removeLayout }]
            : []),
        ]}
      />
      {isAdding && (
        <AddLayoutDialog
          onCancel={() => setIsAdding(false)}
          onAdd={(layout) => {
            const error = addLayout(layout);
            if (!error) setIsAdding(false);
            return error;
          }}
        />
      )}
    </>
  );
}
