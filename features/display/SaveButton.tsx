"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useSavePost } from "@/features/posts/useSavePost";
import { Button } from "@/features/ui/Button";
import { KeyHint } from "@/features/ui/KeyHint";
import { isSameDiagram } from "../diagram/isSameDiagram";
import { useKeyboardContent } from "../keyboard/KeyboardContext";
import type { AskFirst } from "./useUnsavedChangesGuard";

/** Saves your own diagram, or bookmarks or copies someone else's. */
export function SaveButton({
  askFirst,
  onSaveError,
}: {
  askFirst: AskFirst;
  onSaveError: (message: string | null) => void;
}) {
  const router = useRouter();
  const {
    keyDiagram,
    savedDiagram,
    setSavedDiagram,
    currentDiagramMeta,
    setCurrentDiagramMeta,
  } = useKeyboardContent();

  const callbacks = {
    onError: onSaveError,
    onSignInNeeded: () =>
      askFirst(() => router.push("/login"), {
        message:
          "You need to sign in first, and leaving this page loses your changes. To keep them, cancel and export them first.",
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

  const ref = useRef<HTMLDivElement>(null);

  // Ctrl+S also works while typing, unlike the single-letter shortcuts.
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (!(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey) return;
      if (e.key.toLowerCase() !== "s") return;
      // On a narrow window this is hidden, and so its dialogs would be too.
      if (!ref.current?.checkVisibility()) return;
      e.preventDefault();
      if (e.repeat || diagramSave.isSaving) return;
      if (document.querySelector("dialog[open]")) return;
      diagramSave.handleClick();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  return (
    <div ref={ref} className="flex gap-1.5">
      {/* A bookmark wouldn't keep the edits. */}
      {diagramSave.isSomeoneElses &&
        isSameDiagram(keyDiagram, savedDiagram) && (
          <Button
            onClick={diagramSave.handleBookmark}
            disabled={diagramSave.isSaving || diagramSave.isBookmarked}
          >
            {diagramSave.isBookmarked ? "Bookmarked" : "Bookmark"}
          </Button>
        )}
      <Button
        tone="primary"
        onClick={diagramSave.handleClick}
        disabled={diagramSave.isSaving}
      >
        {diagramSave.isSaving
          ? "Saving…"
          : diagramSave.isSomeoneElses
            ? "Save a copy"
            : "Save"}
        <KeyHint>Ctrl S</KeyHint>
      </Button>
      {diagramSave.dialog}
    </div>
  );
}
