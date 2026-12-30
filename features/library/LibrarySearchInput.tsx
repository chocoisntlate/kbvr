"use client";

import { useRef } from "react";
import { inputClasses } from "@/features/ui/inputClasses";
import { useFocusShortcut } from "@/features/ui/useFocusShortcut";

export function LibrarySearchInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  useFocusShortcut(inputRef);

  return (
    <input
      ref={inputRef}
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Search your library"
      placeholder="Search your library (S)"
      className={`${inputClasses} flex-1`}
    />
  );
}
