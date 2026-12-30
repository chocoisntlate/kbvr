"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { sidebarItemClasses } from "@/features/sidebar/SidebarLink";

const emptySubscribe = () => () => {};

function useHasMounted() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

// Toggling `.dark` normally makes every transition-colors element on the
// page fade in sync, which reads as sluggish. Suspend transitions for one
// frame so the theme flips instantly instead.
function switchThemeInstantly(apply: () => void) {
  const style = document.createElement("style");
  style.textContent = "*, *::before, *::after { transition: none !important; }";
  document.head.appendChild(style);
  apply();
  void window.getComputedStyle(document.body).opacity;
  requestAnimationFrame(() => style.remove());
}

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useHasMounted();

  const isDark = mounted && resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={() =>
        switchThemeInstantly(() => setTheme(isDark ? "light" : "dark"))
      }
      className={`${sidebarItemClasses} ${mounted ? "" : "invisible"}`}
    >
      {isDark ? "Light theme" : "Dark theme"}
    </button>
  );
}
