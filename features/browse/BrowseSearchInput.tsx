"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { inputClasses } from "@/features/ui/inputClasses";
import { useFocusShortcut } from "@/features/ui/useFocusShortcut";

export function BrowseSearchInput({
  initialQuery,
  type,
}: {
  initialQuery: string;
  type: string;
}) {
  const [value, setValue] = useState(initialQuery);
  const router = useRouter();
  const pathname = usePathname();
  const inputRef = useRef<HTMLInputElement>(null);

  useFocusShortcut(inputRef);

  useEffect(() => {
    if (value === initialQuery) return; // already what the page shows
    const handle = setTimeout(() => {
      const params = new URLSearchParams();
      params.set("type", type);
      if (value) params.set("q", value);
      router.replace(`${pathname}?${params.toString()}`);
    }, 300);
    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, type]);

  return (
    <input
      ref={inputRef}
      type="text"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      aria-label="Search by name or description"
      placeholder="Search by name or description (S)"
      className={`${inputClasses} flex-1`}
    />
  );
}
