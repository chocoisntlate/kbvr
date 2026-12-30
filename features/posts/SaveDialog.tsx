"use client";

import { useState } from "react";
import { Button } from "@/features/ui/Button";
import { ModalShell } from "@/features/ui/Modal";

export function VisibilityDialog({
  title,
  onCancel,
  onConfirm,
}: {
  title: string;
  onCancel: () => void;
  onConfirm: (isPublic: boolean) => void;
}) {
  const [isPublic, setIsPublic] = useState(true);

  return (
    <ModalShell>
      <h3 className="mb-2 text-[17px] font-semibold">{title}</h3>
      <div className="mb-4 flex flex-col gap-2">
        <label className="flex items-center gap-2">
          <input
            type="radio"
            className="accent-accent"
            checked={isPublic}
            onChange={() => setIsPublic(true)}
          />
          Public: anyone can find and view this
        </label>
        <label className="flex items-center gap-2">
          <input
            type="radio"
            className="accent-accent"
            checked={!isPublic}
            onChange={() => setIsPublic(false)}
          />
          Private: only visible to you
        </label>
      </div>
      <div className="flex justify-end gap-1.5">
        <Button onClick={onCancel}>Cancel</Button>
        <Button tone="primary" onClick={() => onConfirm(isPublic)}>
          Save
        </Button>
      </div>
    </ModalShell>
  );
}

export function ForkChoiceDialog({
  kind,
  onCancel,
  onChooseDuplicate,
  onChooseOriginal,
}: {
  kind: "diagram" | "layout";
  onCancel: () => void;
  onChooseDuplicate: () => void;
  onChooseOriginal: () => void;
}) {
  return (
    <ModalShell>
      <h3 className="mb-2 text-[17px] font-semibold">
        This {kind} was created by someone else
      </h3>
      <p className="mb-4 text-mute">
        Save the original to keep it in sync with the author&apos;s future
        changes, or save a duplicate to make your own independent copy.
      </p>
      <div className="flex flex-col gap-2">
        <Button tone="primary" onClick={onChooseOriginal}>
          Save the original
        </Button>
        <Button onClick={onChooseDuplicate}>Save as duplicate</Button>
        <Button onClick={onCancel}>Cancel</Button>
      </div>
    </ModalShell>
  );
}
