"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/AuthContext";
import { ActionError } from "@/features/ui/ActionError";
import { Button } from "@/features/ui/Button";
import { useRefreshingAction } from "@/features/ui/useRefreshingAction";
import {
  saveLayoutReference,
  setDefaultLayout,
} from "@/features/posts/actions";

export function LayoutActions({
  layoutId,
  ownerId,
  isSaved,
  isDefault,
}: {
  layoutId: string;
  ownerId: string;
  isSaved: boolean;
  isDefault: boolean;
}) {
  const { user } = useAuth();
  const router = useRouter();
  const { run, busy, error } = useRefreshingAction();

  const handle = (action: (id: string) => Promise<void>) =>
    user ? run(() => action(layoutId)) : router.push("/login");

  return (
    <>
      <Button
        onClick={() => handle(setDefaultLayout)}
        disabled={busy || isDefault}
      >
        {isDefault ? "Default" : "Set as default"}
      </Button>
      {user?.id !== ownerId && (
        <Button
          onClick={() => handle(saveLayoutReference)}
          disabled={busy || isSaved}
        >
          {isSaved ? "Saved" : "Save"}
        </Button>
      )}
      <ActionError message={error} />
    </>
  );
}
