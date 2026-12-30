"use client";

import { LayoutPostSummary } from "@/features/posts/types";
import {
  toggleLayoutVisibility,
  duplicateLayout,
  removeSavedLayout,
  deleteLayout,
} from "@/features/posts/actions";
import { VisibilityDialog } from "@/features/posts/VisibilityDialog";
import { PostCard } from "@/features/browse/PostCard";
import { ActionError } from "@/features/ui/ActionError";
import { Button } from "@/features/ui/Button";
import { ConfirmDialog } from "@/features/ui/Modal";
import { useLibraryItemActions } from "./useLibraryItemActions";

export function LayoutLibraryItem({
  post,
  isOwned,
}: {
  post: LayoutPostSummary;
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
    toggleVisibility: toggleLayoutVisibility,
    removeSaved: removeSavedLayout,
    duplicate: duplicateLayout,
    deleteItem: deleteLayout,
  });

  return (
    <>
      <PostCard
        name={post.name}
        href={`/editor?new=1&layout=${post.id}`}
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
          title="Save a copy of this layout"
          onCancel={() => setShowDuplicateDialog(false)}
          onConfirm={handleConfirmDuplicate}
        />
      )}
      {showDeleteDialog && (
        <ConfirmDialog
          title="Delete this layout?"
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
