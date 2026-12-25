"use client";

import { useState, useTransition } from "react";
import { searchPostsAction } from "@/features/posts/readActions";
import type { SearchPostsResult } from "@/features/posts/queries";
import { DiagramPostCard } from "./DiagramPostCard";
import { LayoutPostCard } from "./LayoutPostCard";
import { Button } from "@/features/ui/Button";
import { DiagramPostSummary, LayoutPostSummary } from "@/features/posts/types";

type LayoutFlags = { savedLayoutIds: string[]; defaultLayoutId: string | null };
type DiagramFlags = { savedDiagramIds: string[] };

/** The first page and the flags come from the server; "Load more" adds to it. */
export function BrowseResultsList({
  activeType,
  q,
  firstPage,
  layoutFlags,
  diagramFlags,
}: {
  activeType: "diagram" | "layout";
  q: string;
  firstPage: SearchPostsResult;
  layoutFlags?: LayoutFlags;
  diagramFlags?: DiagramFlags;
}) {
  // app/browse/page.tsx remounts this list for every new type or search.
  const [morePages, setMorePages] = useState<SearchPostsResult[]>([]);
  const [loadingMore, startLoadingMore] = useTransition();

  const pages = [firstPage, ...morePages];
  // Keyed by id: a post added since can push another onto two pages.
  const posts = [
    ...new Map(pages.flatMap((p) => p.posts).map((p) => [p.id, p])).values(),
  ];
  const hasMore = pages.at(-1)!.hasMore;
  const savedLayoutIds = new Set(layoutFlags?.savedLayoutIds);
  const savedDiagramIds = new Set(diagramFlags?.savedDiagramIds);

  const loadMore = () =>
    startLoadingMore(async () => {
      const next = await searchPostsAction(activeType, q, pages.length);
      setMorePages((prev) => [...prev, next]);
    });

  return (
    <div className="flex flex-col gap-4">
      {posts.length === 0 && (
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          No public {activeType}s found.
        </p>
      )}
      {activeType === "diagram"
        ? (posts as DiagramPostSummary[]).map((post) => (
            <DiagramPostCard
              key={post.id}
              post={post}
              isSaved={savedDiagramIds.has(post.id)}
            />
          ))
        : (posts as LayoutPostSummary[]).map((post) => (
            <LayoutPostCard
              key={post.id}
              post={post}
              isSaved={savedLayoutIds.has(post.id)}
              isDefault={layoutFlags?.defaultLayoutId === post.id}
            />
          ))}

      {hasMore && (
        <Button
          className="self-center"
          onClick={loadMore}
          disabled={loadingMore}
        >
          {loadingMore ? "Loading…" : "Load more"}
        </Button>
      )}
    </div>
  );
}
