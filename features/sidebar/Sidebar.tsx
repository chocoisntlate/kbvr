"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/features/auth/AuthContext";
import { RecentDiagrams } from "@/features/recent/RecentDiagrams";
import { ThemeToggle } from "@/features/theme/ThemeToggle";
import { Button } from "@/features/ui/Button";
import { CollapseButton } from "@/features/ui/CollapseButton";
import { createClient } from "@/utils/supabase/client";
import { SidebarLink, sidebarItemClasses } from "./SidebarLink";

function signOut() {
  try {
    createClient()
      .auth.signOut()
      .then(({ error }) => {
        if (error) throw error;
        // A full page load, to drop the private pages the browser has cached.
        window.location.assign("/");
      })
      .catch((err) => {
        console.warn("Sign-out failed:", err);
      });
  } catch (err) {
    console.warn("Sign-out failed:", err);
  }
}

export function Sidebar() {
  const { user, displayName } = useAuth();
  const pathname = usePathname();
  // Only matters below `lg`, where the sidebar is a bar with a menu button.
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  // Only matters from `lg` up.
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <header
      className={`flex shrink-0 flex-col rounded bg-panel p-2 lg:sticky lg:top-2 lg:h-[calc(100dvh-1rem)] ${isCollapsed ? "lg:px-1" : "lg:w-49"}`}
    >
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className={`rounded px-2 py-1 text-[19px] font-semibold ${isCollapsed ? "lg:hidden" : ""}`}
        >
          kbvr
        </Link>
        <Button
          className="lg:hidden"
          onClick={() => setIsMenuOpen((prev) => !prev)}
          aria-expanded={isMenuOpen}
          aria-controls="sidebar-menu"
        >
          Menu
        </Button>
        <CollapseButton
          className="hidden lg:block"
          label={isCollapsed ? "Show sidebar" : "Hide sidebar"}
          direction={isCollapsed ? "right" : "left"}
          isExpanded={!isCollapsed}
          onClick={() => setIsCollapsed((prev) => !prev)}
        />
      </div>

      <div
        id="sidebar-menu"
        className={`min-h-0 flex-1 flex-col overflow-y-auto pt-2 ${isCollapsed ? "lg:hidden" : "lg:flex"} ${
          isMenuOpen ? "flex" : "hidden"
        }`}
        onClick={(e) => {
          if ((e.target as Element).closest("a")) setIsMenuOpen(false);
        }}
      >
        <nav className="flex flex-col" aria-label="Main">
          <SidebarLink
            href="/browse"
            isCurrent={pathname === "/browse"}
            className="text-base"
          >
            Browse
          </SidebarLink>
          <SidebarLink
            href="/library"
            isCurrent={pathname === "/library"}
            className="text-base"
          >
            My Library
          </SidebarLink>
          <SidebarLink href="/editor?new=1" className="text-base">
            New diagram
          </SidebarLink>
          <Suspense>
            <RecentDiagrams />
          </Suspense>
        </nav>

        <div className="mt-auto flex flex-col pt-6">
          <a
            href="https://github.com/chocoisntlate/kbvr"
            target="_blank"
            rel="noopener noreferrer"
            className={sidebarItemClasses}
          >
            GitHub
          </a>
          <ThemeToggle />
          {user ? (
            <>
              <button
                type="button"
                onClick={signOut}
                className={sidebarItemClasses}
              >
                Sign out
              </button>
              <SidebarLink href="/account" isCurrent={pathname === "/account"}>
                <span className="truncate">
                  {displayName ?? user.user_metadata?.full_name ?? user.email}
                </span>
              </SidebarLink>
            </>
          ) : (
            <SidebarLink href="/login" isCurrent={pathname === "/login"}>
              Sign in
            </SidebarLink>
          )}
        </div>
      </div>
    </header>
  );
}
