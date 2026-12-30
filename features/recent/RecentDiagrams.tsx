"use client";

import { useMemo, useSyncExternalStore } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { SidebarLink } from "@/features/sidebar/SidebarLink";
import { parseRecent, readRecent, subscribeToRecent } from "./recentDiagrams";

export function RecentDiagrams() {
  const raw = useSyncExternalStore(subscribeToRecent, readRecent, () => null);
  const recent = useMemo(() => parseRecent(raw), [raw]);
  const pathname = usePathname();
  const openId = useSearchParams().get("diagram");

  if (recent.length === 0) return null;

  return (
    <section>
      <h2 className="px-2 pt-4 pb-1 text-[13px] text-mute">Recent</h2>
      {recent.map(({ id, name, shortcutCount }) => (
        <SidebarLink
          key={id}
          href={`/editor?diagram=${id}`}
          // The whole page, so that it opens at once; there are only a few.
          prefetch
          isCurrent={pathname === "/editor" && openId === id}
        >
          <span className="truncate">{name}</span>
          <span className="font-normal text-mute">{shortcutCount}</span>
        </SidebarLink>
      ))}
    </section>
  );
}
