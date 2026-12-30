"use client";

import { useState } from "react";
import { useAuth } from "@/features/auth/AuthContext";
import { Button } from "@/features/ui/Button";
import { TextField } from "@/features/ui/TextField";
import { ModalShell } from "@/features/ui/Modal";
import { updateDisplayName } from "./actions";

export function DisplayNameGate() {
  const { user, loading, displayName, refreshDisplayName } = useAuth();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (loading || !user || displayName !== null) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await updateDisplayName(name);
      await refreshDisplayName();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <ModalShell>
      <form onSubmit={handleSubmit}>
        <h3 className="mb-1 text-[17px] font-semibold">
          Choose a display name
        </h3>
        <p className="mb-3 text-mute">
          This is how you&apos;ll appear to others on kbvr: on saved diagrams,
          layouts, and your profile. It must be unique.
        </p>
        <TextField
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={30}
          autoFocus
          label="Display name"
        />
        {error && (
          <p role="alert" className="mt-2 text-danger">
            {error}
          </p>
        )}
        <div className="mt-4 flex justify-end">
          <Button
            type="submit"
            tone="primary"
            disabled={busy || name.trim().length === 0}
          >
            {busy ? "Saving…" : "Continue"}
          </Button>
        </div>
      </form>
    </ModalShell>
  );
}
