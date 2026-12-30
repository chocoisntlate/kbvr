"use client";

import { useState } from "react";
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

/** Edits the diagram or layout as JSON, in the place of the key panel. */
export function JsonPanel() {
  const { isJsonEditorVisible } = useKeyboardUI();
  const { layoutIndex } = useKeyboardContent();
  const [target, setTarget] = useState<"diagram" | "layout">("diagram");

  if (!isJsonEditorVisible) return null;

  const Editor = target === "diagram" ? DiagramJson : LayoutJson;

  return (
    <aside
      aria-label="JSON editor"
      className={`${sidePanelClasses} w-100 gap-2.5 px-3.5 py-3`}
    >
      <Editor
        // So that an edit still waiting to be applied can't reach another layout.
        key={target === "layout" ? layoutIndex : undefined}
        tabs={
          <>
            <Button
              tone={target === "diagram" ? "primary" : "neutral"}
              aria-pressed={target === "diagram"}
              onClick={() => setTarget("diagram")}
            >
              Diagram
            </Button>
            <Button
              tone={target === "layout" ? "primary" : "neutral"}
              aria-pressed={target === "layout"}
              onClick={() => setTarget("layout")}
            >
              Layout
            </Button>
          </>
        }
      />
    </aside>
  );
}

function DiagramJson({ tabs }: { tabs: React.ReactNode }) {
  const { keyDiagram, setKeyDiagram } = useKeyboardContent();
  // Last, because they are by far the longest part.
  const { layouts, ...rest } = keyDiagram;
  const draft = useJsonDraft(
    layouts ? { ...rest, layouts } : rest,
    setKeyDiagram,
    DiagramSchema,
  );
  return <JsonEditor label="Diagram JSON" tabs={tabs} {...draft} />;
}

function LayoutJson({ tabs }: { tabs: React.ReactNode }) {
  const { keyLayout, setKeyLayout } = useKeyboardContent();
  const draft = useJsonDraft(keyLayout, setKeyLayout, LayoutSchema);
  return <JsonEditor label="Layout JSON" tabs={tabs} {...draft} />;
}

function JsonEditor({
  label,
  tabs,
  text,
  onChange,
  onBlur,
  error,
}: {
  label: string;
  tabs: React.ReactNode;
} & ReturnType<typeof useJsonDraft>) {
  const { setJsonEditorVisible } = useKeyboardUI();

  return (
    <>
      <div className="flex items-center gap-1.5">
        {tabs}
        <span
          role="status"
          className={`ml-auto font-medium ${error ? "text-danger" : "text-accent"}`}
        >
          {error ? "Not applied" : "Applied"}
        </span>
        <Button onClick={() => setJsonEditorVisible(false)}>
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
        aria-label={label}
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
