"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/AuthContext";
import { ActionError } from "@/features/ui/ActionError";
import { Button } from "@/features/ui/Button";
import { useRefreshingAction } from "@/features/ui/useRefreshingAction";
import { saveDiagramReference } from "@/features/posts/actions";

export function DiagramActions({
  diagramId,
  ownerId,
  isSaved,
}: {
  diagramId: string;
  ownerId: string;
  isSaved: boolean;
}) {
  const { user } = useAuth();
  const router = useRouter();
  const { run, busy, error } = useRefreshingAction();

  if (user?.id === ownerId) return null;

  const handleSave = () =>
    user ? run(() => saveDiagramReference(diagramId)) : router.push("/login");

  return (
    <>
      <Button onClick={handleSave} disabled={busy || isSaved}>
        {isSaved ? "Bookmarked" : "Bookmark"}
      </Button>
      <ActionError message={error} />
    </>
  );
}
