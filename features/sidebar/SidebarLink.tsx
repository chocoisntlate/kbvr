import Link from "next/link";
import type { ReactNode } from "react";
import { LinkPending } from "@/features/ui/LinkPending";

export const sidebarItemClasses =
  "flex w-full shrink-0 items-center justify-between gap-2 rounded px-2 py-1.5 text-left hover:bg-soft";

export function SidebarLink({
  href,
  prefetch,
  isCurrent = false,
  className = "",
  children,
}: {
  href: string;
  prefetch?: boolean;
  isCurrent?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      prefetch={prefetch}
      aria-current={isCurrent ? "page" : undefined}
      className={`${sidebarItemClasses} aria-[current]:bg-current-item aria-[current]:font-semibold ${className}`}
    >
      {children}
      <LinkPending />
    </Link>
  );
}
