"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ConfirmDialog } from "@/features/ui/Modal";
import { useKeyboardContent } from "../keyboard/KeyboardContext";

/** Runs the action, after asking if it would lose unsaved changes. */
export type AskFirst = (
  action: () => void,
  options?: {
    /** What the action replaces; by default both the diagram and layout. */
    only?: "diagram" | "layout";
    message?: string;
  },
) => void;

const isSame = (a: object, b: object) =>
  a === b || JSON.stringify(a) === JSON.stringify(b);

/**
 * Asks before unsaved changes are lost by following a link, closing the tab or
 * importing over them.
 * shortcut: the browser's Back and Forward buttons don't ask, because Next.js
 * can't block them; revisit if it adds a way.
 */
export function useUnsavedChangesGuard() {
  const { keyDiagram, savedDiagram, keyLayout, savedLayout } =
    useKeyboardContent();
  const router = useRouter();
  const [question, setQuestion] = useState<{
    message: string;
    action: () => void;
  } | null>(null);
  const isLeaving = useRef(false);

  const hasDiagramChanged = () => !isSame(keyDiagram, savedDiagram);
  const hasLayoutChanged = () => !isSame(keyLayout, savedLayout);

  const askFirst: AskFirst = (action, { only, message } = {}) => {
    const isDiagramChanged = only !== "layout" && hasDiagramChanged();
    const isLayoutChanged = only !== "diagram" && hasLayoutChanged();
    if (!isDiagramChanged && !isLayoutChanged) return action();

    setQuestion({
      action,
      message:
        message ??
        `Your changes to this ${isDiagramChanged ? "diagram" : "layout"} haven't been saved and will be lost.`,
    });
  };

  const handleClick = useEffectEvent((e: MouseEvent) => {
    const link = (e.target as Element).closest?.("a");
    if (
      !link ||
      link.origin !== location.origin ||
      (link.target && link.target !== "_self") ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey
    ) {
      return;
    }

    const { href, pathname, search } = link;
    const isOpenAlready = href === location.href;
    // Following a link to the open page does nothing, except that "New
    // diagram" must still start over: only a full load does that.
    const isRestart = isOpenAlready && pathname + search === "/editor?new=1";
    if (isOpenAlready && !isRestart) return;
    // The link does it by itself, and shows that its page is loading.
    if (!isRestart && !hasDiagramChanged() && !hasLayoutChanged()) return;

    e.preventDefault();
    e.stopPropagation();
    askFirst(() => {
      if (!isRestart) return router.push(pathname + search);
      isLeaving.current = true;
      location.assign(href);
    });
  });

  const handleBeforeUnload = useEffectEvent((e: BeforeUnloadEvent) => {
    if (isLeaving.current) return;
    if (hasDiagramChanged() || hasLayoutChanged()) {
      e.preventDefault();
    }
  });

  useEffect(() => {
    const onClick = (e: MouseEvent) => handleClick(e);
    const onBeforeUnload = (e: BeforeUnloadEvent) => handleBeforeUnload(e);
    // Capture on window: this has to run before the links' own handlers.
    window.addEventListener("click", onClick, true);
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => {
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("beforeunload", onBeforeUnload);
    };
  }, []);

  const dialog = question && (
    <ConfirmDialog
      title="Discard unsaved changes?"
      message={question.message}
      confirmLabel="Discard changes"
      danger
      onCancel={() => setQuestion(null)}
      onConfirm={() => {
        setQuestion(null);
        question.action();
      }}
    />
  );

  return { askFirst, dialog };
}
