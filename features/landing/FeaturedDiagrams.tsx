import Link from "next/link";
import { FEATURED_DIAGRAM_IDS } from "@/features/landing/featuredDiagrams";
import { getDiagramSummariesByIds } from "@/features/posts/queries";
import { Badge } from "@/features/ui/Badge";
import { LinkPending } from "@/features/ui/LinkPending";

export async function FeaturedDiagrams() {
  const featuredDiagrams = await getDiagramSummariesByIds(FEATURED_DIAGRAM_IDS);

  if (featuredDiagrams.length === 0) {
    return (
      <p className="mt-2 text-mute">
        No featured diagrams yet. Browse{" "}
        <Link href="/browse" className="text-accent underline">
          what&apos;s public
        </Link>{" "}
        in the meantime.
      </p>
    );
  }

  return (
    <div className="mt-2 grid gap-2 sm:grid-cols-2">
      {featuredDiagrams.map((post) => (
        <Link
          key={post.id}
          href={`/editor?diagram=${post.id}`}
          className="flex flex-col rounded bg-soft px-3.5 py-3 wrap-anywhere hover:bg-soft-hover"
        >
          <h3 className="flex flex-wrap items-center gap-2 text-base font-semibold">
            {post.name}
            {post.isOfficial && <Badge>Official</Badge>}
          </h3>
          <p>{post.description ?? "No description yet."}</p>
          <p className="mt-auto pt-2 text-mute">
            {post.shortcutCount} shortcuts, by{" "}
            {post.ownerDisplayName ?? "Unknown"}
          </p>
          <LinkPending />
        </Link>
      ))}
    </div>
  );
}
