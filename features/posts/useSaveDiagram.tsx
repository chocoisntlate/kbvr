"use client";

import { useState } from "react";
import { useAuth } from "@/features/auth/AuthContext";
import { DiagramSchema, type Diagram } from "@/features/spec/diagramSchema";
import { formatIssues } from "@/features/spec/formatIssues";
import { PostMeta } from "./types";
import { VisibilityDialog } from "./VisibilityDialog";
import { saveNewDiagram, updateDiagram, saveDiagramReference } from "./actions";

export function useSaveDiagram(
  diagram: Diagram,
  {
    meta,
    onMetaChange,
    onSaved,
    onError,
    onSignInNeeded,
  }: {
    meta: PostMeta | null;
    onMetaChange: (meta: PostMeta) => void;
    /** What is on screen has been stored. */
    onSaved: () => void;
    /** Called with a message when a save fails, and with null when one starts. */
    onError: (message: string | null) => void;
    onSignInNeeded: () => void;
  },
) {
  const { user, loading } = useAuth();
  const [isAskingVisibility, setIsAskingVisibility] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const isOwnedByMe = !!meta && !!user && meta.ownerId === user.id;
  // Not until it is known who is signed in, or it flashes on your own diagrams.
  const isSomeoneElses = !!meta && !isOwnedByMe && (!!user || !loading);

  /** Runs one save, tracking its status and telling the user if it fails. */
  const save = async (
    write: () => Promise<PostMeta>,
    onDone?: () => void,
    failure = "Couldn't save the diagram. Please try again.",
  ) => {
    setIsAskingVisibility(false);
    setIsSaving(true);
    onError(null);
    try {
      onMetaChange(await write());
      onDone?.();
    } catch (err) {
      console.error(err);
      onError(failure);
    } finally {
      setIsSaving(false);
    }
  };

  /** Like save(), for writes that send what is on screen. */
  const saveContent = (write: () => Promise<PostMeta>) => {
    // The server checks too, but production hides its error messages.
    const result = DiagramSchema.safeParse(diagram);
    if (result.success) return save(write, onSaved);
    setIsAskingVisibility(false);
    onError(`Couldn't save the diagram: ${formatIssues(result.error)}`);
  };

  const handleClick = () => {
    if (!user) {
      onSignInNeeded();
    } else if (isOwnedByMe) {
      saveContent(async () => ({
        ...meta,
        updatedAt: await updateDiagram(meta.id, diagram),
      }));
    } else {
      setIsAskingVisibility(true);
    }
  };

  // Also saves a copy: it sends what is on screen rather than copying the
  // stored original, so edits are kept.
  const handleConfirmNew = (isPublic: boolean) =>
    saveContent(() => saveNewDiagram(diagram, isPublic, meta?.id));

  /** Adds the author's diagram to the library, without any edits made here. */
  const handleBookmark = () => {
    if (!meta) return;
    if (!user) return onSignInNeeded();
    save(
      async () => {
        await saveDiagramReference(meta.id);
        return { ...meta, isSavedByMe: true };
      },
      undefined,
      "Couldn't bookmark the diagram. Please try again.",
    );
  };

  const dialog = isAskingVisibility && (
    <VisibilityDialog
      title={
        isSomeoneElses ? "Save a copy of this diagram" : "Save this diagram"
      }
      onCancel={() => setIsAskingVisibility(false)}
      onConfirm={handleConfirmNew}
    />
  );

  return {
    isSaving,
    /** So it can be bookmarked, and saving makes a copy. */
    isSomeoneElses,
    isBookmarked: !!user && !!meta?.isSavedByMe,
    handleClick,
    handleBookmark,
    dialog,
  };
}
