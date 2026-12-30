"use client";

import { useState } from "react";
import { Button } from "@/features/ui/Button";
import { TextField } from "@/features/ui/TextField";
import {
  signUpWithPassword,
  signInWithUsername,
  requestPasswordReset,
} from "@/features/auth/passwordActions";

type Mode = "sign-in" | "sign-up";

export function PasswordAuthForm() {
  const [mode, setMode] = useState<Mode>("sign-in");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const resetMessages = () => {
    setError(null);
    setNotice(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    setBusy(true);
    try {
      const result =
        mode === "sign-up"
          ? await signUpWithPassword({
              username,
              password,
              email: email.trim(),
            })
          : await signInWithUsername(username, password);

      if (!result.ok) {
        setError(result.error);
      } else {
        // The session cookie was set on the server, which the browser's
        // Supabase client doesn't notice. A full page load makes it re-read it.
        window.location.assign("/");
        return;
      }
      setBusy(false);
    } catch {
      setError("Something went wrong. Please try again.");
      setBusy(false);
    }
  };

  const handleForgotPassword = async () => {
    resetMessages();
    if (!username.trim()) {
      setError("Enter your username first.");
      return;
    }
    setBusy(true);
    try {
      await requestPasswordReset(username, window.location.origin);
      setNotice(
        "If that account has an email on file, a password reset link has been sent.",
      );
    } catch {
      setNotice(
        "If that account has an email on file, a password reset link has been sent.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex max-w-sm flex-col gap-3">
      <div className="flex gap-1.5">
        {(["sign-in", "sign-up"] as const).map((m) => (
          <Button
            key={m}
            tone={m === mode ? "primary" : "neutral"}
            aria-pressed={m === mode}
            onClick={() => {
              setMode(m);
              resetMessages();
            }}
          >
            {m === "sign-in" ? "Sign in" : "Create account"}
          </Button>
        ))}
      </div>

      {mode === "sign-up" && (
        <TextField
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          label="Email"
          autoComplete="email"
          required
        />
      )}
      <TextField
        type="text"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        label={mode === "sign-up" ? "Username" : "Username or email"}
        autoComplete="username"
        // Signing in also accepts an email, which can be longer.
        maxLength={mode === "sign-up" ? 30 : undefined}
      />
      <TextField
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        label="Password"
        autoComplete={mode === "sign-up" ? "new-password" : "current-password"}
      />

      {error && (
        <p role="alert" className="text-danger">
          {error}
        </p>
      )}
      {notice && <p className="text-mute">{notice}</p>}

      <div className="flex items-center justify-between">
        {mode === "sign-in" ? (
          <button
            type="button"
            onClick={handleForgotPassword}
            disabled={busy}
            className="text-mute hover:underline"
          >
            Forgot password?
          </button>
        ) : (
          <span />
        )}
        <Button
          type="submit"
          tone="primary"
          disabled={
            busy ||
            !username.trim() ||
            !password ||
            (mode === "sign-up" && !email.trim())
          }
        >
          {busy
            ? "Please wait…"
            : mode === "sign-up"
              ? "Create account"
              : "Sign in"}
        </Button>
      </div>
    </form>
  );
}
