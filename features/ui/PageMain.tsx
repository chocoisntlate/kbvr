import type { ReactNode } from "react";

/** The panel that every page except the editor and landing page sits in. */
export function PageMain({
  title,
  className = "",
  children,
}: {
  title: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <main
      className={`flex min-h-full flex-col gap-4 rounded bg-panel px-4 py-5 sm:px-7 ${className}`}
    >
      <h1 className="text-[26px] leading-tight font-semibold wrap-anywhere">
        {title}
      </h1>
      {children}
    </main>
  );
}
