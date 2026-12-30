"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";
import { Button } from "@/features/ui/Button";
import { TextField } from "@/features/ui/TextField";
import { PasswordSchema } from "@/features/account/validation";

export function ResetPasswordForm() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsed = PasswordSchema.safeParse(password);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid password.");
      return;
    }

    setBusy(true);
    try {
      const { error: updateError } = await createClient().auth.updateUser({
        password,
      });
      if (updateError) throw updateError;
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <p className="text-mute">
        Your password has been updated.{" "}
        <Link href="/" className="text-accent hover:underline">
          Return home
        </Link>
        .
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex max-w-sm flex-col gap-3">
      <TextField
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        label="New password"
        autoComplete="new-password"
        autoFocus
      />
      {error && (
        <p role="alert" className="text-danger">
          {error}
        </p>
      )}
      <div className="">
        <Button type="submit" tone="primary" disabled={busy || !password}>
          {busy ? "Saving…" : "Set new password"}
        </Button>
      </div>
    </form>
  );
}
