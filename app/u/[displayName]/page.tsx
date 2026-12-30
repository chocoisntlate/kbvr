import { notFound } from "next/navigation";
import {
  getPublicPostsByDisplayName,
  getSavedDiagramIds,
  getSavedLayoutIds,
  getUserDefaultLayoutId,
} from "@/features/posts/queries";
import { DiagramPostCard } from "@/features/browse/DiagramPostCard";
import { LayoutPostCard } from "@/features/browse/LayoutPostCard";
import { Section } from "@/features/ui/Section";
import { PageMain } from "@/features/ui/PageMain";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ displayName: string }>;
}): Promise<Metadata> {
  const { displayName: encoded } = await params;
  const displayName = decodeURIComponent(encoded);
  return {
    title: displayName,
    description: `Public keyboard shortcut diagrams and layouts shared by ${displayName} on kbvr.`,
    openGraph: { type: "profile" },
  };
}

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ displayName: string }>;
}) {
  const { displayName: encoded } = await params;
  const displayName = decodeURIComponent(encoded);

  // The viewer's own saved/default flags don't depend on whose profile this
  // is, so they resolve alongside the profile lookup rather than after it.
  const [result, savedDiagrams, savedLayouts, defaultLayoutId] =
    await Promise.all([
      getPublicPostsByDisplayName(displayName),
      getSavedDiagramIds(),
      getSavedLayoutIds(),
      getUserDefaultLayoutId(),
    ]);
  if (!result) notFound();

  const { diagrams, layouts } = result;
  const savedDiagramIds = new Set(savedDiagrams);
  const savedLayoutIds = new Set(savedLayouts);

  return (
    <PageMain title={displayName}>
      <Section title="Diagrams">
        {diagrams.length === 0 && (
          <p className="text-mute">No public diagrams.</p>
        )}
        {diagrams.map((post) => (
          <DiagramPostCard
            key={post.id}
            post={post}
            isSaved={savedDiagramIds.has(post.id)}
          />
        ))}
      </Section>

      <Section title="Layouts">
        {layouts.length === 0 && (
          <p className="text-mute">No public layouts.</p>
        )}
        {layouts.map((post) => (
          <LayoutPostCard
            key={post.id}
            post={post}
            isSaved={savedLayoutIds.has(post.id)}
            isDefault={defaultLayoutId === post.id}
          />
        ))}
      </Section>
    </PageMain>
  );
}
