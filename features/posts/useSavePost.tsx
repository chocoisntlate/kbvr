"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
    }
  | {
      kind: "layout";
      data: Layout;
      meta: PostMeta | null;
      onMetaChange: (meta: PostMeta) => void;
    };

type DialogStep = "visibility-new" | "fork-choice" | "visibility-fork" | null;

export function useSavePost(
  props: SavePostProps,
  /** Called with a message when a save fails, and with null when one starts. */
  onError: (message: string | null) => void,
) {
  const { kind, meta, onMetaChange } = props;
  const { user } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState<DialogStep>(null);
  const [status, setStatus] = useState<"idle" | "saving" | "error">("idle");

  const isOwnedByMe = !!meta && !!user && meta.ownerId === user.id;
  const alreadySavedReference =
    !!meta && !!user && meta.ownerId !== user.id && meta.isSavedByMe;

  /** Runs one save, tracking its status and telling the user if it fails. */
  const save = async (write: () => Promise<PostMeta | void>) => {
    setStep(null);
    setStatus("saving");
    onError(null);
    try {
      const nextMeta = await write();
      if (nextMeta) onMetaChange(nextMeta);
      setStatus("idle");
    } catch (err) {
      console.error(err);
      setStatus("error");
      onError(`Couldn't save the ${kind}. Please try again.`);
    }
  };

  /** Like save(), for writes that send what is on screen. */
  const saveContent = (write: () => Promise<PostMeta | void>) => {
    // The server checks too, but production hides its error messages.
    const result = (
      kind === "diagram" ? DiagramSchema : LayoutSchema
    ).safeParse(props.data);
    if (result.success) return save(write);
    setStep(null);
    setStatus("error");
    onError(`Couldn't save the ${kind}: ${formatIssues(result.error)}`);
  };

  const handleClick = () => {
    if (!user) {
      router.push("/login");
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

  const label =
    status === "saving"
      ? "Saving…"
      : alreadySavedReference
        ? "Save Copy"
        : "Save";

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
    label,
    status,
    isDisabled: status === "saving",
    handleClick,
    dialog,
  };
}
