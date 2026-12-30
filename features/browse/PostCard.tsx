import type { ReactNode } from "react";
import Link from "next/link";
import { Badge } from "@/features/ui/Badge";
import { LinkPending } from "@/features/ui/LinkPending";

/** One diagram or layout in a list, with its author and buttons beside it. */
export function PostCard({
  name,
  href,
  description,
  ownerDisplayName,
  isOfficial,
  createdAt,
  badges = [],
  actions,
}: {
  name: string;
  href?: string;
  description: string | null;
  ownerDisplayName: string | null;
  isOfficial: boolean;
  createdAt: string;
  badges?: string[];
  actions: ReactNode;
}) {
  return (
    <article className="relative -mx-2.5 grid items-center gap-x-5 gap-y-2 rounded px-2.5 py-3 hover:bg-page/40 md:grid-cols-[minmax(0,1fr)_9rem_19rem]">
      <div className="min-w-0 wrap-anywhere">
        <h3 className="flex flex-wrap items-center gap-x-2 gap-y-1 text-base font-semibold">
          {href ? (
            // Its ::after covers the whole card, below the other link and buttons.
            <Link
              href={href}
              className="after:absolute after:inset-0 after:rounded hover:underline"
            >
              {name}
              <LinkPending />
            </Link>
          ) : (
            name
          )}
          {isOfficial && <Badge>Official</Badge>}
          {badges.map((badge) => (
            <Badge key={badge}>{badge}</Badge>
          ))}
        </h3>
        {description && <p className="text-mute">{description}</p>}
      </div>
      <p className="text-mute wrap-anywhere">
        By{" "}
        {ownerDisplayName ? (
          <Link
            href={`/u/${encodeURIComponent(ownerDisplayName)}`}
            className="relative hover:text-ink hover:underline"
          >
            {ownerDisplayName}
          </Link>
        ) : (
          "Unknown"
        )}
        <br className="hidden md:inline" />
        <span className="md:hidden"> · </span>
        {/* The server may format dates for another place than the browser. */}
        <time dateTime={createdAt} suppressHydrationWarning>
          {new Date(createdAt).toLocaleDateString()}
        </time>
      </p>
      <div className="flex flex-wrap gap-1.5 *:relative md:justify-end">
        {actions}
      </div>
    </article>
  );
}
