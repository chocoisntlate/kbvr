"use client";

import { useState } from "react";
import { useAuth } from "@/features/auth/AuthContext";
import { formatIssues } from "@/features/spec/formatIssues";
import { LayoutSchema, type Layout } from "@/features/spec/layoutSchema";
import { saveNewLayout } from "./actions";
import { VisibilityDialog } from "./VisibilityDialog";

/** Saves a layout to the user's library, always as a new post. */
export function useSaveLayoutCopy(
  layout: Layout,
  {
    onError,
    onSaved,
  }: {
    /** Called with a message when a save fails, and with null when one starts. */
    onError: (message: string | null) => void;
    onSaved: () => void;
  },
) {
  const { user } = useAuth();
  const [isAskingVisibility, setIsAskingVisibility] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const save = async (isPublic: boolean) => {
    setIsAskingVisibility(false);
    // The server checks too, but production hides its error messages.
    const result = LayoutSchema.safeParse(layout);
    if (!result.success) {
      onError(`Couldn't save the layout: ${formatIssues(result.error)}`);
      return;
    }

    setIsSaving(true);
    onError(null);
    try {
      await saveNewLayout(layout, isPublic);
      onSaved();
    } catch (err) {
      console.error(err);
      onError("Couldn't save the layout. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return {
    isSaving,
    handleClick: () =>
      user
        ? setIsAskingVisibility(true)
        : onError("Sign in to save a copy to your Library."),
    dialog: isAskingVisibility && (
      <VisibilityDialog
        title="Save a copy of this layout"
        onCancel={() => setIsAskingVisibility(false)}
        onConfirm={save}
      />
    ),
  };
}
