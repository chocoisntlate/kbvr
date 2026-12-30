"use client";

import { createContext, useContext, useState } from "react";
import { Diagram } from "../spec/diagramSchema";
import { Layout } from "@/features/spec/layoutSchema";
import { INTRODUCTION_DIAGRAM } from "@/examples/default.diagram";
import {
  appendLayout,
  getAddLayoutError,
  getShownIndex,
  getShownLayout,
  moveLayoutFirst,
  removeLayoutAt,
  replaceLayout,
} from "../diagram/layouts";
import { PostMeta } from "@/features/posts/types";

// ------------------------------------------------------------------
// Content: the diagram with its layouts + its saved-post metadata.
// Changes only on import/save/switch, so components that only read
// this (e.g. InfoDisplay) don't re-render on key clicks or mode toggles.
// ------------------------------------------------------------------

type KeyboardContentType = {
  keyDiagram: Diagram;
  setKeyDiagram: React.Dispatch<React.SetStateAction<Diagram>>;
  /** The diagram as it was last opened, imported or saved. */
  savedDiagram: Diagram;
  setSavedDiagram: React.Dispatch<React.SetStateAction<Diagram>>;
  /** The diagram's layout that is showing. */
  keyLayout: Layout;
  layoutIndex: number;
  setKeyLayout: (layout: Layout) => void;
  showLayout: (index: number) => void;
  /** Adds a layout and shows it, or returns why it can't be added. */
  addLayout: (layout: Layout) => string | null;
  /** Makes the diagram open with the layout that is showing. */
  makeLayoutFirst: () => void;
  /** Removes the layout that is showing. */
  removeLayout: () => void;
  currentDiagramMeta: PostMeta | null;
  setCurrentDiagramMeta: React.Dispatch<React.SetStateAction<PostMeta | null>>;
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
  /** What the JSON editor shows: the whole diagram, its shown layout or, when closed, null. */
  jsonView: "diagram" | "layout" | null;
  setJsonView: React.Dispatch<React.SetStateAction<KeyboardUIType["jsonView"]>>;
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
  initialDiagramMeta,
  children,
}: {
  initialDiagram?: Diagram;
  initialDiagramMeta?: PostMeta | null;
  children: React.ReactNode;
}) {
  const [keyDiagram, setKeyDiagram] = useState<Diagram>(
    initialDiagram ?? INTRODUCTION_DIAGRAM,
  );
  const [chosenLayout, setChosenLayout] = useState(0);
  const layoutIndex = getShownIndex(keyDiagram, chosenLayout);
  const keyLayout = getShownLayout(keyDiagram, layoutIndex);
  const [savedDiagram, setSavedDiagram] = useState(keyDiagram);
  const [currentDiagramMeta, setCurrentDiagramMeta] = useState<PostMeta | null>(
    initialDiagramMeta ?? null,
  );

  const [jsonView, setJsonView] = useState<KeyboardUIType["jsonView"]>(null);
  const [activeMode, setActiveMode] = useState<string | null>(null);

  const [pressedKeys, setPressedKeys] = useState<Set<string>>(() => new Set());
  const [previewKeys, setPreviewKeys] = useState<Set<string> | null>(null);

  const showLayout = (index: number) => {
    setChosenLayout(index);
    setPressedKeys(new Set()); // the other layout may not have the held keys
  };
  const setKeyLayout = (layout: Layout) =>
    setKeyDiagram((prev) => replaceLayout(prev, layoutIndex, layout));
  const addLayout = (layout: Layout) => {
    const error = getAddLayoutError(keyDiagram, layout);
    if (error) return error;
    setKeyDiagram((prev) => appendLayout(prev, layout));
    showLayout(keyDiagram.layouts?.length ?? 0);
    return null;
  };
  const makeLayoutFirst = () => {
    setKeyDiagram((prev) => moveLayoutFirst(prev, layoutIndex));
    showLayout(0);
  };
  const removeLayout = () => {
    setKeyDiagram((prev) => removeLayoutAt(prev, layoutIndex));
    showLayout(0);
  };

  return (
    <KeyboardContentContext.Provider
      value={{
        keyDiagram,
        setKeyDiagram,
        savedDiagram,
        setSavedDiagram,
        keyLayout,
        layoutIndex,
        setKeyLayout,
        showLayout,
        addLayout,
        makeLayoutFirst,
        removeLayout,
        currentDiagramMeta,
        setCurrentDiagramMeta,
      }}
    >
      <KeyboardUIContext.Provider
        value={{
          jsonView,
          setJsonView,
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
