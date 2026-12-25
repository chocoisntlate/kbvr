"use client";

import { Button } from "./Button";

// showModal() rather than the `open` attribute: it keeps keyboard focus inside
// the dialog and makes the page behind it inert.
function openModal(dialog: HTMLDialogElement | null) {
  if (dialog && !dialog.open) dialog.showModal();
}

export function ModalShell({
  children,
  size = "sm",
  scroll = false,
}: {
  children: React.ReactNode;
  size?: "sm" | "md";
  scroll?: boolean;
}) {
  const maxWidth = size === "md" ? "max-w-md" : "max-w-sm";
  return (
    <dialog
      ref={openModal}
      // Each modal decides for itself how it closes.
      onKeyDown={(e) => {
        if (e.key === "Escape") e.preventDefault();
      }}
      onCancel={(e) => e.preventDefault()}
      className={`m-auto w-full ${maxWidth} rounded-lg bg-white p-4 text-neutral-900 backdrop:bg-black/30 dark:bg-neutral-900 dark:text-neutral-100 dark:backdrop:bg-black/50 ${
        scroll ? "max-h-[90vh] flex flex-col" : ""
      }`}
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
      <h3 className="mb-3 text-sm font-semibold">{title}</h3>
      <p className="mb-4 text-xs text-neutral-600 dark:text-neutral-400">
        {message}
      </p>
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          variant="ghost"
          tone={danger ? "danger" : "primary"}
          onClick={onConfirm}
        >
          {confirmLabel}
        </Button>
      </div>
    </ModalShell>
  );
}
