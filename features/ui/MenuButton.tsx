"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { Button } from "./Button";
import type { ButtonTone } from "./buttonClasses";
import { KeyHint } from "./KeyHint";

/** A button that opens a short list of actions below it. */
export function MenuButton({
  label,
  tone,
  items,
}: {
  label: string;
  tone?: ButtonTone;
  items: {
    label: string;
    keyHint?: string;
    /** Whether this is the picked one of several choices. */
    isCurrent?: boolean;
    /** Sets this item and those after it apart with a line. */
    startsGroup?: boolean;
    onSelect: () => void;
    disabled?: boolean;
  }[];
}) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const closeOutside = (e: Event) => {
      if (!ref.current?.contains(e.target as Node)) setIsOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
    };
  }, [isOpen]);

  return (
    <div
      ref={ref}
      className="relative"
      onKeyDown={(e) => {
        if (!isOpen || e.key !== "Escape") return;
        e.stopPropagation(); // or it would also reset the held keys
        setIsOpen(false);
        ref.current?.querySelector("button")?.focus();
      }}
    >
      <Button
        tone={tone}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
      >
        <span className="inline-block max-w-60 truncate align-bottom">
          {label}
        </span>
        <span aria-hidden className="ml-1 opacity-60">
          ▾
        </span>
      </Button>

      {isOpen && (
        <div className="absolute top-full right-0 z-20 mt-1 flex min-w-full flex-col rounded bg-selected p-1 text-selected-ink">
          {items.map((item, index) => (
            // Labels can repeat, so they can't be the key.
            <Fragment key={index}>
              {item.startsGroup && (
                <div
                  aria-hidden
                  className="mx-2.5 my-1 h-px shrink-0 bg-current opacity-25"
                />
              )}
              <button
                type="button"
                disabled={item.disabled}
                aria-current={item.isCurrent}
                onClick={() => {
                  setIsOpen(false);
                  item.onSelect();
                }}
                className="rounded max-w-80 truncate px-2.5 py-1.5 text-left not-disabled:hover:bg-accent not-disabled:hover:text-accent-ink disabled:opacity-50"
              >
                {item.isCurrent && <span aria-hidden>✓ </span>}
                {item.label}
                {item.keyHint && <KeyHint>{item.keyHint}</KeyHint>}
              </button>
            </Fragment>
          ))}
        </div>
      )}
    </div>
  );
}
