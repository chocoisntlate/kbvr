import type { ReactNode } from "react";

/** The panel that every page except the editor and landing page sits in. */
export function PageMain({
  className = "gap-6",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <main
      className={`flex min-h-full flex-col rounded bg-panel px-4 py-5 sm:px-7 ${className}`}
    >
      {children}
    </main>
  );
}
