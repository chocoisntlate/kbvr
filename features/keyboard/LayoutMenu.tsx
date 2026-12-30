"use client";

import { useState } from "react";
import { useSavePost } from "@/features/posts/useSavePost";
import { exportJson } from "../display/importExportUtil";
import { MAX_LAYOUTS } from "../spec/diagramSchema";
import { MenuButton } from "../ui/MenuButton";
import { ConfirmDialog } from "../ui/Modal";
import { Notice } from "../ui/Notice";
import { AddLayoutDialog } from "./AddLayoutDialog";
import { useKeyboardContent, useKeyboardUI } from "./KeyboardContext";

/** Picks which of the diagram's layouts is shown, and what to do with it. */
export function LayoutMenu() {
  const {
    keyDiagram,
    keyLayout,
    layoutIndex,
    showLayout,
    addLayout,
    makeLayoutFirst,
    removeLayout,
  } = useKeyboardContent();
  const { setJsonView } = useKeyboardUI();
  const [isAdding, setIsAdding] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const [notice, setNotice] = useState<{
    text: string;
    isError: boolean;
  } | null>(null);
  const { layouts = [] } = keyDiagram;

  const showError = (text: string | null) =>
    setNotice(text === null ? null : { text, isError: true });
  const copySave = useSavePost(
    {
      kind: "layout",
      data: keyLayout,
      onSaved: () =>
        setNotice({
          text: "A copy of the layout is in your Library.",
          isError: false,
        }),
    },
    {
      onError: showError,
      onSignInNeeded: () =>
        showError("Sign in to save a copy to your Library."),
    },
  );

  return (
    <div className="flex flex-col items-end gap-1.5">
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
          ...(layoutIndex > 0
            ? [
                {
                  label: "Open diagram with this layout",
                  onSelect: makeLayoutFirst,
                },
              ]
            : []),
          ...(layouts.length > 0
            ? [
                {
                  label: "Remove this layout…",
                  onSelect: () => setIsRemoving(true),
                },
              ]
            : []),
          // Not for the standard layout, which isn't part of the diagram.
          ...(layouts.length > 0
            ? [
                {
                  label: "Edit this layout as JSON",
                  startsGroup: true,
                  onSelect: () => setJsonView("layout"),
                },
              ]
            : []),
          {
            label: "Export this layout",
            startsGroup: layouts.length === 0,
            onSelect: () => exportJson(keyLayout.name, keyLayout, "keylayout"),
          },
          {
            label: copySave.isSaving ? "Saving…" : "Save a copy to Library…",
            onSelect: copySave.handleClick,
            disabled: copySave.isSaving,
          },
        ]}
      />
      {notice && <Notice {...notice} onDismiss={() => setNotice(null)} />}
      {copySave.dialog}
      {isRemoving && (
        <ConfirmDialog
          title="Remove this layout?"
          message={`"${keyLayout.name}" will be removed from this diagram. To keep it, cancel and export it or save a copy to your Library first.`}
          confirmLabel="Remove"
          danger
          onCancel={() => setIsRemoving(false)}
          onConfirm={() => {
            setIsRemoving(false);
            removeLayout();
          }}
        />
      )}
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
    </div>
  );
}
