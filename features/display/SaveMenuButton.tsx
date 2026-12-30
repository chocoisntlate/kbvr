"use client";

import { useRouter } from "next/navigation";
import { useSavePost } from "@/features/posts/useSavePost";
import { MenuButton } from "@/features/ui/MenuButton";
import { useKeyboardContent } from "../keyboard/KeyboardContext";
import type { AskFirst } from "./useUnsavedChangesGuard";

export function SaveMenuButton({
  askFirst,
  onSaveError,
}: {
  askFirst: AskFirst;
  onSaveError: (message: string | null) => void;
}) {
  const router = useRouter();
  const {
    keyDiagram,
    setSavedDiagram,
    currentDiagramMeta,
    setCurrentDiagramMeta,
    keyLayout,
    setSavedLayout,
    currentLayoutMeta,
    setCurrentLayoutMeta,
  } = useKeyboardContent();

  const callbacks = {
    onError: onSaveError,
    onSignInNeeded: () =>
      askFirst(() => router.push("/login"), {
        message:
          "You need to sign in to save, and leaving this page loses your changes. To keep them, cancel and export them first.",
      }),
  };
  const diagramSave = useSavePost(
    {
      kind: "diagram",
      data: keyDiagram,
      meta: currentDiagramMeta,
      onMetaChange: setCurrentDiagramMeta,
      onSaved: () => setSavedDiagram(keyDiagram),
    },
    callbacks,
  );
  const layoutSave = useSavePost(
    {
      kind: "layout",
      data: keyLayout,
      meta: currentLayoutMeta,
      onMetaChange: setCurrentLayoutMeta,
      onSaved: () => setSavedLayout(keyLayout),
    },
    callbacks,
  );

  return (
    <>
      <MenuButton
        label={diagramSave.isSaving || layoutSave.isSaving ? "Saving…" : "Save"}
        tone="primary"
        items={[
          {
            label: diagramSave.isCopy ? "Copy of diagram" : "Diagram",
            onSelect: diagramSave.handleClick,
            disabled: diagramSave.isSaving,
          },
          {
            label: layoutSave.isCopy ? "Copy of layout" : "Layout",
            onSelect: layoutSave.handleClick,
            disabled: layoutSave.isSaving,
          },
        ]}
      />
      {diagramSave.dialog}
      {layoutSave.dialog}
    </>
  );
}
