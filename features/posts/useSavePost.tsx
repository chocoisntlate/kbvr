"use client";

import { useState } from "react";
import { useAuth } from "@/features/auth/AuthContext";
import { DiagramSchema, type Diagram } from "@/features/spec/diagramSchema";
import { LayoutSchema, type Layout } from "@/features/spec/layoutSchema";
import { formatIssues } from "@/features/spec/formatIssues";
import { PostMeta } from "./types";
import { VisibilityDialog } from "./VisibilityDialog";
import {
  saveNewDiagram,
  updateDiagram,
  saveDiagramReference,
  saveNewLayout,
} from "./actions";

type SavePostProps =
  | {
      kind: "diagram";
      data: Diagram;
      meta: PostMeta | null;
      onMetaChange: (meta: PostMeta) => void;
      /** What is on screen has been stored. */
      onSaved: () => void;
    }
  | {
      /** Always published as a new post. */
      kind: "layout";
      data: Layout;
      meta?: undefined;
      onMetaChange?: undefined;
      /** What is on screen has been stored. */
      onSaved: () => void;
    };

export function useSavePost(
  props: SavePostProps,
  {
    onError,
    onSignInNeeded,
  }: {
    /** Called with a message when a save fails, and with null when one starts. */
    onError: (message: string | null) => void;
    onSignInNeeded: () => void;
  },
) {
  const { kind, meta, onMetaChange, onSaved } = props;
  const { user, loading } = useAuth();
  const [isAskingVisibility, setIsAskingVisibility] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const isOwnedByMe = !!meta && !!user && meta.ownerId === user.id;
  // Not until it is known who is signed in, or it flashes on your own diagrams.
  const isSomeoneElses = !!meta && !isOwnedByMe && (!!user || !loading);

  /** Runs one save, tracking its status and telling the user if it fails. */
  const save = async (
    write: () => Promise<PostMeta | void>,
    onDone?: () => void,
    failure = `Couldn't save the ${kind}. Please try again.`,
  ) => {
    setIsAskingVisibility(false);
    setIsSaving(true);
    onError(null);
    try {
      const nextMeta = await write();
      if (nextMeta) onMetaChange?.(nextMeta);
      onDone?.();
    } catch (err) {
      console.error(err);
      onError(failure);
    } finally {
      setIsSaving(false);
    }
  };

  /** Like save(), for writes that send what is on screen. */
  const saveContent = (write: () => Promise<PostMeta | void>) => {
    // The server checks too, but production hides its error messages.
    const result = (
      kind === "diagram" ? DiagramSchema : LayoutSchema
    ).safeParse(props.data);
    if (result.success) return save(write, onSaved);
    setIsAskingVisibility(false);
    onError(`Couldn't save the ${kind}: ${formatIssues(result.error)}`);
  };

  const handleClick = () => {
    if (!user) {
      onSignInNeeded();
    } else if (kind === "diagram" && isOwnedByMe) {
      saveContent(() => updateDiagram(meta.id, props.data));
    } else {
      setIsAskingVisibility(true);
    }
  };

  // Also saves a duplicate: it sends what is on screen rather than copying the
  // stored original, so edits made before duplicating are kept.
  const handleConfirmNew = (isPublic: boolean) =>
    saveContent(() =>
      kind === "diagram"
        ? saveNewDiagram(props.data, isPublic, meta?.id)
        : saveNewLayout(props.data, isPublic),
    );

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
        kind === "layout"
          ? "Publish this layout"
          : isSomeoneElses
            ? "Duplicate this diagram"
            : "Save this diagram"
      }
      onCancel={() => setIsAskingVisibility(false)}
      onConfirm={handleConfirmNew}
    />
  );

  return {
    isSaving,
    /** So it can be bookmarked, and saving makes a duplicate. */
    isSomeoneElses,
    isBookmarked: !!user && !!meta?.isSavedByMe,
    handleClick,
    handleBookmark,
    dialog,
  };
}
