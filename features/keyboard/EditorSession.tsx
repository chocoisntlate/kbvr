"use client";

import {
  useEffect,
  useEffectEvent,
  useState,
  type ComponentProps,
} from "react";
import { useSearchParams } from "next/navigation";
import { rememberDiagram } from "@/features/recent/recentDiagrams";
import { editorSource, nextSession, type Session } from "./editorSource";
import { KeyboardContextProvider, useKeyboardContent } from "./KeyboardContext";

/**
 * Starts the editor afresh when another diagram is opened, but not when saving
 * gives the open one a new URL: that must keep what is on screen.
 */
export function EditorSession({
  source,
  children,
  ...initial
}: { source: string } & ComponentProps<typeof KeyboardContextProvider>) {
  const params = useSearchParams();
  const url = editorSource({
    diagram: params.get("diagram"),
    isNew: params.get("new"),
    layout: params.get("layout"),
  });

  const [session, setSession] = useState<Session>({
    url,
    source,
    adopted: null,
    count: 0,
  });

  const next = nextSession(session, url, source);
  if (next !== session) setSession(next);

  const adoptSource = (adopted: string) => {
    setSession((prev) => ({ ...prev, adopted }));
    window.history.replaceState(
      null,
      "",
      adopted === "new" ? "/editor?new=1" : `/editor?diagram=${adopted}`,
    );
  };

  return (
    <KeyboardContextProvider key={session.count} {...initial}>
      <OpenDiagramTracker url={url} adoptSource={adoptSource} />
      {children}
    </KeyboardContextProvider>
  );
}

/** Keeps the URL and the Recent list in step with the diagram that is open. */
function OpenDiagramTracker({
  url,
  adoptSource,
}: {
  url: string;
  adoptSource: (source: string) => void;
}) {
  const { savedDiagram, currentDiagramMeta: meta } = useKeyboardContent();

  const track = useEffectEvent(() => {
    if (meta) {
      rememberDiagram({
        id: meta.id,
        name: savedDiagram.name,
        shortcutCount: savedDiagram.shortcuts.length,
      });
    }
    // An import has no post, so it must not keep the previous diagram's URL.
    const next = meta?.id ?? (/^(intro$|new)/.test(url) ? url : "new");
    if (next !== url) adoptSource(next);
  });

  useEffect(() => track(), [meta, savedDiagram]);

  return null;
}
