import { useState } from "react";
import { PostMeta } from "@/features/posts/types";
import { useRefreshingAction } from "@/features/ui/useRefreshingAction";

type LibraryItemActions = {
  toggleVisibility: (id: string, isPublic: boolean) => Promise<void>;
  removeSaved: (id: string) => Promise<void>;
  duplicate: (id: string, isPublic: boolean) => Promise<PostMeta>;
  deleteItem: (id: string) => Promise<void>;
};

export function useLibraryItemActions(
  postId: string,
  isPublic: boolean,
  actions: LibraryItemActions,
) {
  const { run, busy, error } = useRefreshingAction();
  const [showDuplicateDialog, setShowDuplicateDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const handleToggleVisibility = () =>
    run(() => actions.toggleVisibility(postId, !isPublic));

  const handleRemove = () => run(() => actions.removeSaved(postId));

  const handleConfirmDuplicate = (asPublic: boolean) => {
    setShowDuplicateDialog(false);
    return run(() => actions.duplicate(postId, asPublic));
  };

  const handleDelete = () => {
    setShowDeleteDialog(false);
    return run(() => actions.deleteItem(postId));
  };

  return {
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
    run,
  };
}
