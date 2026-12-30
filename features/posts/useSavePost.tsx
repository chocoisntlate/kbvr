"use client";

import { useState } from "react";
import { useAuth } from "@/features/auth/AuthContext";
import { DiagramSchema, type Diagram } from "@/features/spec/diagramSchema";
import { LayoutSchema, type Layout } from "@/features/spec/layoutSchema";
import { formatIssues } from "@/features/spec/formatIssues";
import { PostMeta } from "./types";
import { VisibilityDialog, ForkChoiceDialog } from "./SaveDialog";
import {
  saveNewDiagram,
  updateDiagram,
  saveDiagramReference,
  saveNewLayout,
  updateLayout,
  saveLayoutReference,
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
      kind: "layout";
      data: Layout;
      meta: PostMeta | null;
      onMetaChange: (meta: PostMeta) => void;
      /** What is on screen has been stored. */
      onSaved: () => void;
    };

type DialogStep = "visibility-new" | "fork-choice" | "visibility-fork" | null;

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
  const { user } = useAuth();
  const [step, setStep] = useState<DialogStep>(null);
  const [isSaving, setIsSaving] = useState(false);

  const isOwnedByMe = !!meta && !!user && meta.ownerId === user.id;
  const alreadySavedReference =
    !!meta && !!user && meta.ownerId !== user.id && meta.isSavedByMe;

  /** Runs one save, tracking its status and telling the user if it fails. */
  const save = async (
    write: () => Promise<PostMeta | void>,
    onDone?: () => void,
  ) => {
    setStep(null);
    setIsSaving(true);
    onError(null);
    try {
      const nextMeta = await write();
      if (nextMeta) onMetaChange(nextMeta);
      onDone?.();
    } catch (err) {
      console.error(err);
      onError(`Couldn't save the ${kind}. Please try again.`);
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
    setStep(null);
    onError(`Couldn't save the ${kind}: ${formatIssues(result.error)}`);
  };

  const handleClick = () => {
    if (!user) {
      onSignInNeeded();
    } else if (!meta) {
      setStep("visibility-new");
    } else if (isOwnedByMe) {
      saveContent(() =>
        kind === "diagram"
          ? updateDiagram(meta.id, props.data)
          : updateLayout(meta.id, props.data),
      );
    } else {
      setStep(alreadySavedReference ? "visibility-fork" : "fork-choice");
    }
  };

  // Also saves a duplicate: it sends what is on screen rather than copying the
  // stored original, so edits made before choosing "Save as duplicate" are kept.
  const handleConfirmNew = (isPublic: boolean) =>
    saveContent(() =>
      kind === "diagram"
        ? saveNewDiagram(props.data, isPublic, meta?.id)
        : saveNewLayout(props.data, isPublic, meta?.id),
    );

  const handleChooseOriginal = () => {
    if (!meta) return;
    save(async () => {
      if (kind === "diagram") await saveDiagramReference(meta.id);
      else await saveLayoutReference(meta.id);
      return { ...meta, isSavedByMe: true };
    });
  };

  const dialog =
    step === "visibility-new" ? (
      <VisibilityDialog
        title={`Save this ${kind}`}
        onCancel={() => setStep(null)}
        onConfirm={handleConfirmNew}
      />
    ) : step === "fork-choice" ? (
      <ForkChoiceDialog
        kind={kind}
        onCancel={() => setStep(null)}
        onChooseDuplicate={() => setStep("visibility-fork")}
        onChooseOriginal={handleChooseOriginal}
      />
    ) : step === "visibility-fork" ? (
      <VisibilityDialog
        title={`Save your duplicate ${kind}`}
        onCancel={() => setStep(null)}
        onConfirm={handleConfirmNew}
      />
    ) : null;

  return {
    isSaving,
    /** The author's original is in the library already, so this makes a copy. */
    isCopy: alreadySavedReference,
    handleClick,
    dialog,
  };
}
