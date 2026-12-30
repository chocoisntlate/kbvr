import Link from "next/link";
import { Suspense } from "react";
import { searchPosts } from "@/features/posts/queries";
import {
  getBrowseLayoutFlagsAction,
  getBrowseDiagramFlagsAction,
} from "@/features/posts/readActions";
import { BrowseSearchInput } from "@/features/browse/BrowseSearchInput";
import { RefreshButton } from "@/features/ui/RefreshButton";
import { FeaturedDiagrams } from "@/features/browse/FeaturedDiagrams";
import { BrowseResultsList } from "@/features/browse/BrowseResultsList";
import { buttonClasses } from "@/features/ui/buttonClasses";
import { Section } from "@/features/ui/Section";
import { PageMain } from "@/features/ui/PageMain";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Browse",
  description:
    "Browse public keyboard shortcut diagrams and layouts shared by the kbvr community.",
};

export default async function BrowsePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; type?: string }>;
}) {
  const { q = "", type } = await searchParams;
  const activeType = type === "layout" ? "layout" : "diagram";

  const tabHref = (t: "diagram" | "layout") =>
    `/browse?type=${t}${q ? `&q=${encodeURIComponent(q)}` : ""}`;

  return (
    <PageMain title="Browse">
      <nav aria-label="Type" className="flex gap-1.5">
        {(["diagram", "layout"] as const).map((t) => (
          <Link
            key={t}
            href={tabHref(t)}
            aria-current={t === activeType ? "page" : undefined}
            className={buttonClasses({
              tone: t === activeType ? "primary" : "neutral",
            })}
          >
            {t === "diagram" ? "Diagrams" : "Layouts"}
          </Link>
        ))}
      </nav>

      <div className="flex items-center gap-1.5">
        <BrowseSearchInput initialQuery={q} type={activeType} />
        <RefreshButton />
      </div>

      <Suspense
        key={`${activeType}:${q}`}
        fallback={<p className="text-mute">Loading…</p>}
      >
        {activeType === "diagram" && !q ? (
          <>
            <FeaturedDiagrams />
            <Section title="Newest">
              <BrowseResults activeType={activeType} q={q} />
            </Section>
          </>
        ) : (
          <BrowseResults activeType={activeType} q={q} />
        )}
      </Suspense>
    </PageMain>
  );
}

async function BrowseResults({
  activeType,
  q,
}: {
  activeType: "diagram" | "layout";
  q: string;
}) {
  const [firstPage, layoutFlags, diagramFlags] = await Promise.all([
    searchPosts(activeType, q, 0),
    activeType === "layout" ? getBrowseLayoutFlagsAction() : undefined,
    activeType === "diagram" ? getBrowseDiagramFlagsAction() : undefined,
  ]);

  return (
    <BrowseResultsList
      activeType={activeType}
      q={q}
      firstPage={firstPage}
      layoutFlags={layoutFlags}
      diagramFlags={diagramFlags}
    />
  );
}
