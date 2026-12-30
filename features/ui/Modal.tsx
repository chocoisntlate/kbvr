"use client";

import { Button } from "./Button";

// showModal() rather than the `open` attribute: it keeps keyboard focus inside
// the dialog and makes the page behind it inert.
function openModal(dialog: HTMLDialogElement | null) {
  if (dialog && !dialog.open) dialog.showModal();
}

export function ModalShell({ children }: { children: React.ReactNode }) {
  return (
    <dialog
      ref={openModal}
      // Each modal decides for itself how it closes.
      onKeyDown={(e) => {
        if (e.key === "Escape") e.preventDefault();
      }}
      onCancel={(e) => e.preventDefault()}
      className="m-auto w-full max-w-md rounded bg-panel p-5 text-ink backdrop:bg-black/50"
    >
      {children}
    </dialog>
  );
}

export function ConfirmDialog({
  title,
  message,
  confirmLabel = "Confirm",
  danger,
  onCancel,
  onConfirm,
}: {
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <ModalShell>
      <h3 className="mb-1 text-[17px] font-semibold">{title}</h3>
      <p className="mb-4 text-mute">{message}</p>
      <div className="flex justify-end gap-1.5">
        <Button onClick={onCancel}>Cancel</Button>
        <Button tone={danger ? "danger" : "primary"} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </ModalShell>
  );
}
