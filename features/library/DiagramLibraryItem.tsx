"use client";

import { DiagramPostSummary } from "@/features/posts/types";
import {
  toggleDiagramVisibility,
  duplicateDiagram,
  removeSavedDiagram,
  deleteDiagram,
} from "@/features/posts/actions";
import { VisibilityDialog } from "@/features/posts/VisibilityDialog";
import { PostCard } from "@/features/browse/PostCard";
import { ActionError } from "@/features/ui/ActionError";
import { Button } from "@/features/ui/Button";
import { ConfirmDialog } from "@/features/ui/Modal";
import { useLibraryItemActions } from "./useLibraryItemActions";

export function DiagramLibraryItem({
  post,
  isOwned,
}: {
  post: DiagramPostSummary;
  isOwned: boolean;
}) {
  const { isPublic } = post;
  const {
    busy,
    error,
    showDuplicateDialog,
    setShowDuplicateDialog,
    showDeleteDialog,
    setShowDeleteDialog,
    handleToggleVisibility,
    handleRemove,
    handleConfirmDuplicate,
    handleDelete,
  } = useLibraryItemActions(post.id, isPublic, {
    toggleVisibility: toggleDiagramVisibility,
    removeSaved: removeSavedDiagram,
    duplicate: duplicateDiagram,
    deleteItem: deleteDiagram,
  });

  return (
    <>
      <PostCard
        name={post.name}
        href={`/editor?diagram=${post.id}`}
        description={post.description}
        ownerDisplayName={post.ownerDisplayName}
        isOfficial={post.isOfficial}
        createdAt={post.createdAt}
        badges={[isOwned ? (isPublic ? "Public" : "Private") : "Bookmarked"]}
        actions={
          <>
            {isOwned ? (
              <>
                <Button onClick={handleToggleVisibility} disabled={busy}>
                  Make {isPublic ? "private" : "public"}
                </Button>
                <Button
                  tone="danger"
                  onClick={() => setShowDeleteDialog(true)}
                  disabled={busy}
                >
                  Delete
                </Button>
              </>
            ) : (
              <>
                <Button
                  onClick={() => setShowDuplicateDialog(true)}
                  disabled={busy}
                >
                  Save a copy
                </Button>
                <Button onClick={handleRemove} disabled={busy}>
                  Remove
                </Button>
              </>
            )}
            <ActionError message={error} />
          </>
        }
      />
      {showDuplicateDialog && (
        <VisibilityDialog
          title="Save a copy of this diagram"
          onCancel={() => setShowDuplicateDialog(false)}
          onConfirm={handleConfirmDuplicate}
        />
      )}
      {showDeleteDialog && (
        <ConfirmDialog
          title="Delete this diagram?"
          message={`"${post.name}" will be permanently deleted. This can't be undone.`}
          confirmLabel="Delete"
          danger
          onCancel={() => setShowDeleteDialog(false)}
          onConfirm={handleDelete}
        />
      )}
    </>
  );
}
