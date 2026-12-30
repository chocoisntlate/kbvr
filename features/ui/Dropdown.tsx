"use client";

import { useEffect, useRef, type RefObject } from "react";

export type DropdownItem<T> = {
  label: string;
  value: T;
};

export function Dropdown<T>({
  items,
  value,
  onChange,
  isOpen,
  onOpenChange,
  highlightedIndex,
  onHighlightChange,
  triggerRef,
}: {
  items: DropdownItem<T>[];
  value: T;
  onChange: (value: T) => void;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  highlightedIndex: number;
  onHighlightChange: (index: number) => void;
  triggerRef?: RefObject<HTMLElement | null>;
}) {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    function handleMouseDown(e: MouseEvent) {
      const target = e.target as Node;
      if (menuRef.current?.contains(target)) return;
      if (triggerRef?.current?.contains(target)) return;
      onOpenChange(false);
    }

    document.addEventListener("mousedown", handleMouseDown);
    return () => document.removeEventListener("mousedown", handleMouseDown);
  }, [isOpen, onOpenChange, triggerRef]);

  if (!isOpen) return null;

  return (
    <div
      ref={menuRef}
      role="listbox"
      className="absolute right-0 top-full z-20 mt-1 flex min-w-full flex-col rounded bg-selected p-1 text-selected-ink"
    >
      {items.map((item, index) => (
        <button
          key={index}
          role="option"
          aria-selected={value === item.value}
          onClick={() => {
            onChange(item.value);
            onOpenChange(false);
          }}
          onMouseEnter={() => onHighlightChange(index)}
          className={`flex items-center justify-between gap-4 whitespace-nowrap rounded px-2.5 py-1.5 text-left ${
            index === highlightedIndex ? "bg-accent text-accent-ink" : ""
          } ${value === item.value ? "font-semibold" : ""}`}
        >
          <span>{item.label}</span>
        </button>
      ))}
    </div>
  );
}
