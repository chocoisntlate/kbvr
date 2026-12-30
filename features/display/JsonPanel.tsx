"use client";

import { IBM_Plex_Mono } from "next/font/google";
import { useKeyboardContent, useKeyboardUI } from "../keyboard/KeyboardContext";
import { DiagramSchema } from "../spec/diagramSchema";
import { LayoutSchema } from "../spec/layoutSchema";
import { Button } from "../ui/Button";
import { KeyHint } from "../ui/KeyHint";
import { sidePanelClasses } from "../ui/sidePanelClasses";
import { useJsonDraft } from "./hooks/useJsonDraft";

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: "400",
  preload: false, // most visits never open this panel
});

/** Edits the diagram or only its shown layout as JSON, instead of the key panel. */
export function JsonPanel() {
  const { jsonView } = useKeyboardUI();
  const { keyDiagram, layoutIndex } = useKeyboardContent();

  if (!jsonView) return null;

  return (
    <aside
      aria-label="JSON editor"
      className={`${sidePanelClasses} w-100 gap-2.5 px-3.5 py-3`}
    >
      {jsonView === "layout" && keyDiagram.layouts?.length ? (
        // Keyed so that an edit still waiting to be applied can't reach
        // another layout.
        <LayoutJson key={layoutIndex} />
      ) : (
        <DiagramJson />
      )}
    </aside>
  );
}

function DiagramJson() {
  const { keyDiagram, setKeyDiagram } = useKeyboardContent();
  // Last, because they are by far the longest part.
  const { layouts, ...rest } = keyDiagram;
  const draft = useJsonDraft(
    layouts ? { ...rest, layouts } : rest,
    setKeyDiagram,
    DiagramSchema,
  );
  return <JsonEditor title="Diagram" {...draft} />;
}

function LayoutJson() {
  const { keyLayout, setKeyLayout } = useKeyboardContent();
  const draft = useJsonDraft(keyLayout, setKeyLayout, LayoutSchema);
  return <JsonEditor title={`Layout: ${keyLayout.name}`} isPart {...draft} />;
}

function JsonEditor({
  title,
  isPart,
  text,
  onChange,
  onBlur,
  error,
}: {
  title: string;
  /** Whether this is only a part of the diagram. */
  isPart?: boolean;
} & ReturnType<typeof useJsonDraft>) {
  const { setJsonView } = useKeyboardUI();

  return (
    <>
      <h2 className="text-[17px] font-semibold wrap-anywhere">{title}</h2>
      <div className="flex items-center gap-1.5">
        {isPart && (
          <Button onClick={() => setJsonView("diagram")}>Whole diagram</Button>
        )}
        <span
          role="status"
          className={`ml-auto font-medium ${error ? "text-danger" : "text-accent"}`}
        >
          {error ? "Not applied" : "Applied"}
        </span>
        <Button onClick={() => setJsonView(null)}>
          Close<KeyHint>J</KeyHint>
        </Button>
      </div>
      {error && (
        <p
          id="json-error"
          className="max-h-32 shrink-0 overflow-y-auto text-danger wrap-anywhere"
        >
          {error}. The keyboard still shows the last valid version.
        </p>
      )}
      <textarea
        aria-label={`${title} JSON`}
        aria-invalid={!!error}
        aria-describedby={error ? "json-error" : undefined}
        spellCheck={false}
        value={text}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        className={`${plexMono.className} min-h-0 flex-1 resize-none rounded bg-soft px-3 py-2.5 text-[13px] leading-relaxed`}
      />
    </>
  );
}
