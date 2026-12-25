"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/AuthContext";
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
  const { run, busy } = useRefreshingAction();

  if (user?.id === ownerId) return null;

  const handleSave = () =>
    user ? run(() => saveDiagramReference(diagramId)) : router.push("/login");

  return (
    <Button onClick={handleSave} disabled={busy || isSaved}>
      {isSaved ? "Saved" : "Save"}
    </Button>
  );
}
