"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import {
  validateShortcut,
  type EditableShortcut,
  type KeyLabels,
} from "../diagram/shortcut";
import type { Shortcut } from "../spec/diagramSchema";
import { Button } from "../ui/Button";
import { KeyHint } from "../ui/KeyHint";
import { useFocusShortcut } from "../ui/useFocusShortcut";

const INPUT = "block w-full rounded bg-soft px-2.5 py-1.5";
const NEW_MODE = "+";

/**
 * Applies every valid edit as it is typed. While a field is invalid, the
 * diagram keeps the last valid version.
 */
export function KeybindForm({
  shortcut,
  initial,
  labels,
  modes,
  otherShortcuts,
  onApply,
  onRemove,
}: {
  /** The keybind being edited, or null for one that isn't valid yet. */
  shortcut: Shortcut | null;
  initial: EditableShortcut;
  labels: KeyLabels;
  modes: string[];
  otherShortcuts: Shortcut[];
  onApply: (shortcut: Shortcut) => void;
  onRemove: () => void;
}) {
  const [fields, setFields] = useState(initial);
  const [isChanged, setIsChanged] = useState(false);
  const [isNamingMode, setIsNamingMode] = useState(false);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);
  const isNew = shortcut === null;
  useFocusShortcut(descriptionRef, "e");

  // Start over when another keybind opens, but not for the form's own edits.
  const [applied, setApplied] = useState(shortcut);
  if (shortcut !== applied) {
    setApplied(shortcut);
    setFields(initial);
    setIsChanged(false);
    setIsNamingMode(false);
  }

  useEffect(() => {
    if (isNew) descriptionRef.current?.focus();
  }, [isNew]);

  const result = validateShortcut(fields, labels, otherShortcuts);
  const errors = isChanged && !result.success ? result.errors : {};

  const change = (patch: Partial<EditableShortcut>) => {
    const next = { ...fields, ...patch };
    setFields(next);
    setIsChanged(true);
    const result = validateShortcut(next, labels, otherShortcuts);
    if (!result.success) return;
    setApplied(result.data);
    onApply(result.data);
  };

  // A mode named for a new keybind isn't part of the diagram yet.
  const modeOptions =
    fields.mode && !modes.includes(fields.mode)
      ? [...modes, fields.mode]
      : modes;

  return (
    <div className="mt-3 flex flex-col gap-3">
      <Field
        label="Keys"
        hint={
          <>
            Type the keys to hold first, like{" "}
            <b className="font-medium">ctrl-left + shift-left</b>. Leave empty
            if the combination is just the key itself.
          </>
        }
        error={errors.keys}
      >
        {(props) => (
          <div className="flex flex-wrap items-center gap-1.5">
            <input
              {...props}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              className={`${INPUT} min-w-0 flex-1 basis-40`}
              value={fields.heldKeys}
              onChange={(e) => change({ heldKeys: e.target.value })}
            />
            <span className="flex max-w-full items-center gap-1.5">
              +
              <span className="min-w-0 cursor-not-allowed rounded bg-soft px-2.5 py-1.5 wrap-anywhere text-mute">
                {fields.lastKey}
              </span>
            </span>
          </div>
        )}
      </Field>
      <Field
        label={
          <>
            Description<KeyHint>(E)</KeyHint>
          </>
        }
        error={errors.description}
      >
        {(props) => (
          <textarea
            {...props}
            ref={descriptionRef}
            rows={4}
            className={`${INPUT} resize-y`}
            value={fields.description}
            onChange={(e) => change({ description: e.target.value })}
          />
        )}
      </Field>

      {isNamingMode ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const mode = String(new FormData(e.currentTarget).get("mode"));
            if (mode.trim()) change({ mode: mode.trim() });
            setIsNamingMode(false);
          }}
        >
          <Field label="New mode">
            {(props) => (
              <div className="flex gap-1.5">
                <input
                  {...props}
                  name="mode"
                  maxLength={100}
                  autoComplete="off"
                  autoFocus
                  className={`${INPUT} min-w-0`}
                />
                <Button type="submit">Add</Button>
              </div>
            )}
          </Field>
        </form>
      ) : modeOptions.length > 0 ? (
        <Field label="Mode" error={errors.mode}>
          {(props) => (
            <select
              {...props}
              className={INPUT}
              value={fields.mode}
              onChange={(e) =>
                e.target.value === NEW_MODE
                  ? setIsNamingMode(true)
                  : change({ mode: e.target.value })
              }
            >
              <option value="">No mode</option>
              {modeOptions.map((mode) => (
                <option key={mode} value={mode}>
                  {mode[0].toUpperCase() + mode.slice(1)}
                </option>
              ))}
              <option value={NEW_MODE}>New mode…</option>
            </select>
          )}
        </Field>
      ) : (
        <button
          type="button"
          onClick={() => setIsNamingMode(true)}
          className="self-start font-medium text-accent hover:underline"
        >
          Add mode
        </button>
      )}

      <Button
        tone={isNew ? "neutral" : "danger"}
        className="self-start"
        onClick={onRemove}
      >
        {isNew ? "Cancel" : "Delete"}
      </Button>
    </div>
  );
}

function Field({
  label,
  hint,
  error,
  children,
}: {
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  children: (props: {
    id: string;
    "aria-invalid": boolean;
    "aria-describedby": string | undefined;
  }) => ReactNode;
}) {
  const id = useId();
  return (
    <div className="group">
      <label htmlFor={id} className="mb-1 block font-medium">
        {label}
      </label>
      {children({
        id,
        "aria-invalid": !!error,
        "aria-describedby":
          [hint && `${id}-hint`, error && `${id}-error`]
            .filter(Boolean)
            .join(" ") || undefined,
      })}
      {hint && (
        <p
          id={`${id}-hint`}
          className="mt-1 hidden text-mute group-focus-within:block"
        >
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1 text-danger">
          {error}.
        </p>
      )}
    </div>
  );
}
