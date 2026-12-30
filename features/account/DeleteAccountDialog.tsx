"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { Button } from "@/features/ui/Button";
import { Section } from "@/features/ui/Section";
import { TextField } from "@/features/ui/TextField";
import { ModalShell } from "@/features/ui/Modal";
import { deleteAccount } from "./actions";

export function DeleteAccountDialog({ displayName }: { displayName: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const canConfirm = confirmText.trim() === displayName;

  const closeDialog = () => {
    setOpen(false);
    setConfirmText("");
    setError(null);
  };

  const handleDelete = async () => {
    setBusy(true);
    setError(null);
    try {
      await deleteAccount();
      await createClient()
        .auth.signOut()
        .catch(() => {});
      router.push("/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setBusy(false);
    }
  };

  return (
    <Section title="Danger zone">
      <p className="text-mute">
        Deleting your account permanently removes every diagram and layout you
        own, along with your saved items. This can&apos;t be undone.
      </p>
      <Button tone="danger" onClick={() => setOpen(true)}>
        Delete account
      </Button>

      {open && (
        <ModalShell>
          <h3 className="mb-1 text-[17px] font-semibold">
            Delete your account?
          </h3>
          <p className="mb-3 text-mute">
            Type your display name (<strong>{displayName}</strong>) to confirm.
            This can&apos;t be undone.
          </p>
          <TextField
            type="text"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            label="Display name"
            autoFocus
          />
          {error && (
            <p role="alert" className="mt-2 text-danger">
              {error}
            </p>
          )}
          <div className="mt-4 flex justify-end gap-1.5">
            <Button onClick={closeDialog} disabled={busy}>
              Cancel
            </Button>
            <Button
              tone="danger"
              onClick={handleDelete}
              disabled={!canConfirm || busy}
            >
              {busy ? "Deleting…" : "Delete my account"}
            </Button>
          </div>
        </ModalShell>
      )}
    </Section>
  );
}
