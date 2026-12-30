"use client";

import { signInWithGoogle } from "@/features/auth/signInWithGoogle";
import { PasswordAuthForm } from "@/features/auth/PasswordAuthForm";
import { Button } from "@/features/ui/Button";

export function LoginPageContent() {
  return (
    <div className="flex max-w-sm flex-col gap-4">
      <Button className="w-full" onClick={() => signInWithGoogle()}>
        Sign in with Google
      </Button>

      <p className="text-mute">Or use a password:</p>

      <PasswordAuthForm />
    </div>
  );
}
