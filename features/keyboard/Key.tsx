"use client";

import { useRef } from "react";
import type { Shortcut } from "../spec/diagramSchema";
import { ActionList } from "../diagram/ActionList";
import { HoverTooltip } from "./HoverTooltip";

type KeyProps = {
  label: string;
  widthScale: number;
  /** The shortcuts this key completes with the keys that are held. */
  shortcuts: Shortcut[];
  showModes: boolean;
  onPress: () => void;
  isPressed: boolean;
  /** The held key that was pressed last, which the key panel shows. */
  isSelected: boolean;
};

export function Key({
  label,
  widthScale,
  shortcuts,
  showModes,
  onPress,
  isPressed,
  isSelected,
}: KeyProps) {
  const isHandledByMouse = useRef(false);
  const actions = shortcuts.flatMap(({ description }) => description);

  return (
    <button
      type="button"
      // A mouse press responds on the way down; touch waits for the click so
      // that scrolling doesn't press keys.
      onPointerDown={(e) => {
        isHandledByMouse.current = e.pointerType === "mouse" && e.button === 0;
        if (isHandledByMouse.current) onPress();
      }}
      onClick={(e) => {
        // detail is 0 for a click made with the keyboard
        if (!isHandledByMouse.current || e.detail === 0) onPress();
        isHandledByMouse.current = false;
      }}
      aria-pressed={isPressed}
      className={`relative h-(--unit) flex-none overflow-hidden rounded text-left select-none focus-visible:-outline-offset-3 focus-visible:outline-current ${
        isSelected
          ? "bg-selected text-selected-ink"
          : isPressed
            ? "bg-accent text-accent-ink"
            : actions.length > 0
              ? "bg-bound text-bound-ink hover:bg-bound-hover"
              : "bg-soft text-mute hover:bg-soft-hover"
      }`}
      style={{ width: keyWidth(widthScale) }}
    >
      <span className="absolute top-0.5 left-1.5 text-xs font-semibold">
        {label}
      </span>

      {actions.length > 1 && (
        <span
          className={`absolute top-1 right-1 min-w-3.5 rounded-[3px] px-0.5 text-center text-[10px] leading-3.5 font-semibold ${
            isSelected
              ? "bg-selected-ink text-selected"
              : isPressed
                ? "bg-accent-ink text-accent"
                : "bg-accent text-accent-ink"
          }`}
        >
          {actions.length}
        </span>
      )}

      {actions.length > 0 && (
        <>
          <span className="absolute inset-x-1 top-[18px] line-clamp-2 pb-[0.1em] font-condensed text-[clamp(9.8px,calc(var(--unit)*0.2),13px)] leading-[1.1] font-medium">
            {actions[0]}
          </span>

          <HoverTooltip>
            <ActionList shortcuts={shortcuts} showModes={showModes} />
          </HoverTooltip>
        </>
      )}
    </button>
  );
}

/** A wide key also covers the gaps between the keys it stands in for. */
export function keyWidth(widthScale: number) {
  return `calc(${widthScale} * var(--unit) + ${widthScale - 1} * var(--gap))`;
}
