import type { ReactNode } from "react";

export function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="mt-2 space-y-2">
      <h2 className="text-[17px] font-semibold">{title}</h2>
      {children}
    </section>
  );
}
