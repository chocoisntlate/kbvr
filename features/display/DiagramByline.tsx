"use client";

import Link from "next/link";
import { useAuth } from "@/features/auth/AuthContext";
import type { PostMeta } from "@/features/posts/types";

/** Who the open diagram belongs to, and when it last changed. */
export function DiagramByline({ meta }: { meta: PostMeta }) {
  const { user } = useAuth();
  const { ownerDisplayName } = meta;
  const owner =
    user?.id === meta.ownerId ? "you" : (ownerDisplayName ?? "Unknown");

  return (
    <p className="text-xs text-mute wrap-anywhere">
      By{" "}
      {ownerDisplayName ? (
        <Link
          href={`/u/${encodeURIComponent(ownerDisplayName)}`}
          className="font-semibold hover:text-ink hover:underline"
        >
          {owner}
        </Link>
      ) : (
        owner
      )}
      {" · Updated "}
      {/* The server may format dates for another place than the browser. */}
      <time dateTime={meta.updatedAt} suppressHydrationWarning>
        {new Date(meta.updatedAt).toLocaleDateString(undefined, {
          dateStyle: "medium",
        })}
      </time>
    </p>
  );
}
