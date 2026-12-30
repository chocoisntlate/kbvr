"use client";

import { useState } from "react";
import { useAuth } from "@/features/auth/AuthContext";
import { Button } from "@/features/ui/Button";
import { inputClasses } from "@/features/ui/inputClasses";
import { updateDisplayName } from "./actions";

export function DisplayNameForm({ initialName }: { initialName: string }) {
  const { refreshDisplayName } = useAuth();
  const [name, setName] = useState(initialName);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setSaved(false);
    try {
      await updateDisplayName(name);
      await refreshDisplayName();
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <label htmlFor="display-name" className="font-medium">
        Display name
      </label>
      <div className="flex gap-1.5">
        <input
          id="display-name"
          type="text"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setSaved(false);
          }}
          maxLength={30}
          className={`${inputClasses} flex-1`}
        />
        <Button type="submit" disabled={busy || name.trim().length === 0}>
          {busy ? "Saving…" : "Save"}
        </Button>
      </div>
      {error && (
        <p role="alert" className="text-danger">
          {error}
        </p>
      )}
      {saved && !error && (
        <p role="status" className="text-accent">
          Saved.
        </p>
      )}
    </form>
  );
}
