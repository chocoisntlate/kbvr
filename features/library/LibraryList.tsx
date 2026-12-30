"use client";

import { useMemo, useState } from "react";
import type { LibraryData } from "@/features/posts/readActions";
import { DiagramLibraryItem } from "./DiagramLibraryItem";
import { LayoutLibraryItem } from "./LayoutLibraryItem";
import { LibrarySearchInput } from "./LibrarySearchInput";
import { Section } from "@/features/ui/Section";
import { RefreshButton } from "@/features/ui/RefreshButton";

export function LibraryList({ diagrams, layouts }: LibraryData) {
  const [query, setQuery] = useState("");

  const trimmedQuery = query.trim().toLowerCase();
  const filteredDiagrams = useMemo(
    () =>
      diagrams.filter(({ post }) =>
        post.name.toLowerCase().includes(trimmedQuery),
      ),
    [diagrams, trimmedQuery],
  );
  const filteredLayouts = useMemo(
    () =>
      layouts.filter(({ post }) =>
        post.name.toLowerCase().includes(trimmedQuery),
      ),
    [layouts, trimmedQuery],
  );

  return (
    <>
      <div className="flex items-center gap-1.5">
        <LibrarySearchInput value={query} onChange={setQuery} />
        <RefreshButton />
      </div>

      <Section title="Diagrams">
        {diagrams.length === 0 && (
          <p className="text-mute">
            No diagrams yet. Bookmark one in Browse, or save your own in the
            editor.
          </p>
        )}
        {diagrams.length > 0 && filteredDiagrams.length === 0 && (
          <p className="text-mute">No diagrams match &quot;{query}&quot;.</p>
        )}
        {filteredDiagrams.map(({ post, isOwned }) => (
          <DiagramLibraryItem key={post.id} post={post} isOwned={isOwned} />
        ))}
      </Section>

      <Section title="Layouts">
        {layouts.length === 0 && (
          <p className="text-mute">
            No layouts yet. Bookmark one in Browse, or save your own from the
            Layout menu in the editor.
          </p>
        )}
        {layouts.length > 0 && filteredLayouts.length === 0 && (
          <p className="text-mute">No layouts match &quot;{query}&quot;.</p>
        )}
        {filteredLayouts.map(({ post, isOwned }) => (
          <LayoutLibraryItem key={post.id} post={post} isOwned={isOwned} />
        ))}
      </Section>
    </>
  );
}
