"use client";

import { createContext, useContext, useState } from "react";
import { Diagram } from "../spec/diagramSchema";
import { Layout } from "@/features/spec/layoutSchema";
import { INTRODUCTION_DIAGRAM } from "@/examples/default.diagram";
import { QWERTY_US_80 } from "../../examples/default.layout";
import { PostMeta } from "@/features/posts/types";

// ------------------------------------------------------------------
// Content: diagram/layout data + their saved-post metadata.
// Changes only on import/save/switch, so components that only read
// this (e.g. InfoDisplay) don't re-render on key clicks or mode toggles.
// ------------------------------------------------------------------

type KeyboardContentType = {
  keyDiagram: Diagram;
  setKeyDiagram: React.Dispatch<React.SetStateAction<Diagram>>;
  /** The diagram as it was last opened, imported or saved. */
  savedDiagram: Diagram;
  setSavedDiagram: React.Dispatch<React.SetStateAction<Diagram>>;
  keyLayout: Layout;
  setKeyLayout: React.Dispatch<React.SetStateAction<Layout>>;
  savedLayout: Layout;
  setSavedLayout: React.Dispatch<React.SetStateAction<Layout>>;
  currentDiagramMeta: PostMeta | null;
  setCurrentDiagramMeta: React.Dispatch<React.SetStateAction<PostMeta | null>>;
  currentLayoutMeta: PostMeta | null;
  setCurrentLayoutMeta: React.Dispatch<React.SetStateAction<PostMeta | null>>;
};

const KeyboardContentContext = createContext<KeyboardContentType | undefined>(
  undefined,
);

export const useKeyboardContent = () => {
  const context = useContext(KeyboardContentContext);
  if (!context)
    throw new Error(
      "useKeyboardContent must be used within a KeyboardContextProvider",
    );
  return context;
};

// ------------------------------------------------------------------
// UI: mode and panel flags. Changes occasionally, independent of
// which key is pressed.
// ------------------------------------------------------------------

type KeyboardUIType = {
  isJsonEditorVisible: boolean;
  setJsonEditorVisible: React.Dispatch<React.SetStateAction<boolean>>;
  activeMode: string | null;
  setActiveMode: React.Dispatch<React.SetStateAction<string | null>>;
};

const KeyboardUIContext = createContext<KeyboardUIType | undefined>(undefined);

export const useKeyboardUI = () => {
  const context = useContext(KeyboardUIContext);
  if (!context)
    throw new Error(
      "useKeyboardUI must be used within a KeyboardContextProvider",
    );
  return context;
};

// ------------------------------------------------------------------
// Pressed keys: changes on every key click, the hottest state in the
// app. Kept isolated so nothing else re-renders because of it.
// ------------------------------------------------------------------

type PressedKeysType = {
  /** In the order they were pressed; the last one is the selected key. */
  pressedKeys: Set<string>;
  setPressedKeys: React.Dispatch<React.SetStateAction<Set<string>>>;
  /** Keys to show as held instead, while pointing at a shortcut in the list. */
  previewKeys: Set<string> | null;
  setPreviewKeys: React.Dispatch<React.SetStateAction<Set<string> | null>>;
};

const PressedKeysContext = createContext<PressedKeysType | undefined>(
  undefined,
);

export const usePressedKeys = () => {
  const context = useContext(PressedKeysContext);
  if (!context)
    throw new Error(
      "usePressedKeys must be used within a KeyboardContextProvider",
    );
  return context;
};

// ------------------------------------------------------------------
// Provider
// ------------------------------------------------------------------

export function KeyboardContextProvider({
  initialDiagram,
  initialLayout,
  initialDiagramMeta,
  initialLayoutMeta,
  children,
}: {
  initialDiagram?: Diagram;
  initialLayout?: Layout;
  initialDiagramMeta?: PostMeta | null;
  initialLayoutMeta?: PostMeta | null;
  children: React.ReactNode;
}) {
  const [keyDiagram, setKeyDiagram] = useState<Diagram>(
    initialDiagram ?? INTRODUCTION_DIAGRAM,
  );
  const [keyLayout, setKeyLayout] = useState<Layout>(
    initialLayout ?? QWERTY_US_80,
  );
  const [savedDiagram, setSavedDiagram] = useState(keyDiagram);
  const [savedLayout, setSavedLayout] = useState(keyLayout);
  const [currentDiagramMeta, setCurrentDiagramMeta] = useState<PostMeta | null>(
    initialDiagramMeta ?? null,
  );
  const [currentLayoutMeta, setCurrentLayoutMeta] = useState<PostMeta | null>(
    initialLayoutMeta ?? null,
  );

  const [isJsonEditorVisible, setJsonEditorVisible] = useState<boolean>(false);
  const [activeMode, setActiveMode] = useState<string | null>(null);

  const [pressedKeys, setPressedKeys] = useState<Set<string>>(() => new Set());
  const [previewKeys, setPreviewKeys] = useState<Set<string> | null>(null);

  return (
    <KeyboardContentContext.Provider
      value={{
        keyDiagram,
        setKeyDiagram,
        savedDiagram,
        setSavedDiagram,
        keyLayout,
        setKeyLayout,
        savedLayout,
        setSavedLayout,
        currentDiagramMeta,
        setCurrentDiagramMeta,
        currentLayoutMeta,
        setCurrentLayoutMeta,
      }}
    >
      <KeyboardUIContext.Provider
        value={{
          isJsonEditorVisible,
          setJsonEditorVisible,
          activeMode,
          setActiveMode,
        }}
      >
        <PressedKeysContext.Provider
          value={{ pressedKeys, setPressedKeys, previewKeys, setPreviewKeys }}
        >
          {children}
        </PressedKeysContext.Provider>
      </KeyboardUIContext.Provider>
    </KeyboardContentContext.Provider>
  );
}
