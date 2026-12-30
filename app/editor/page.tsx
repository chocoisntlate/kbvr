import { Suspense } from "react";
import { notFound } from "next/navigation";
import { EditorHeader } from "@/features/display/EditorHeader";
import { JsonPanel } from "@/features/display/JsonPanel";
import { Keyboard } from "@/features/keyboard/Keyboard";
import { ModeTabs } from "@/features/keyboard/ModeTabs";
import { EditorSession } from "@/features/keyboard/EditorSession";
import { ShortcutList } from "@/features/search/ShortcutList";
import { KeyPanel } from "@/features/key-panel/KeyPanel";
import { getDiagramById, getDefaultLayout } from "@/features/posts/queries";
import { PostMeta } from "@/features/posts/types";
import { Diagram } from "@/features/spec/diagramSchema";
import { Layout } from "@/features/spec/layoutSchema";
import type { Metadata } from "next";

const EMPTY_DIAGRAM: Diagram = {
  name: "Untitled Diagram",
  shortcuts: [],
};

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ diagram?: string; new?: string }>;
}): Promise<Metadata> {
  const { diagram: diagramId, new: isNew } = await searchParams;
  if (isNew) return { robots: { index: false } };
  if (!diagramId) return { alternates: { canonical: "/editor" } };

  const result = await getDiagramById(diagramId);
  if (!result) return {};

  const { name, shortcuts, ...data } = result.post.data;
  const description =
    data.description ||
    `${name} on an interactive keyboard. Shortcuts: ${shortcuts.length}.`;
  return {
    title: name,
    description,
    alternates: { canonical: `/editor?diagram=${result.post.id}` },
    openGraph: { title: name, description },
  };
}

export default function EditorPage({
  searchParams,
}: {
  searchParams: Promise<{ diagram?: string; new?: string }>;
}) {
  return (
    <main className="flex min-h-full gap-2">
      <Suspense
        fallback={
          <p className="flex-1 rounded bg-panel px-3.5 py-3 text-mute">
            Loading…
          </p>
        }
      >
        <EditorContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function EditorContent({
  searchParams,
}: {
  searchParams: Promise<{ diagram?: string; new?: string }>;
}) {
  const { diagram: diagramId, new: isNew } = await searchParams;

  // Independent of each other, so they share one round trip's worth of
  // latency rather than two.
  const [result, defaultLayout] = await Promise.all([
    !isNew && diagramId ? getDiagramById(diagramId) : null,
    getDefaultLayout(),
  ]);

  let initialDiagram: Diagram | undefined;
  let initialDiagramMeta: PostMeta | null | undefined;

  if (isNew) {
    initialDiagram = EMPTY_DIAGRAM;
  } else if (diagramId) {
    if (!result) notFound();
    initialDiagram = result.post.data;
    initialDiagramMeta = {
      id: result.post.id,
      ownerId: result.post.ownerId,
      ownerDisplayName: result.post.ownerDisplayName,
      isPublic: result.post.isPublic,
      isOfficial: result.post.isOfficial,
      isSavedByMe: result.isSavedByMe,
    };
  }

  let initialLayout: Layout | undefined;
  let initialLayoutMeta: PostMeta | null | undefined;

  if (defaultLayout) {
    initialLayout = defaultLayout.data;
    initialLayoutMeta = {
      id: defaultLayout.id,
      ownerId: defaultLayout.ownerId,
      ownerDisplayName: defaultLayout.ownerDisplayName,
      isPublic: defaultLayout.isPublic,
      isOfficial: defaultLayout.isOfficial,
      isSavedByMe: true,
    };
  }

  return (
    <EditorSession
      source={isNew ? "new" : (diagramId ?? "intro")}
      initialDiagram={initialDiagram}
      initialDiagramMeta={initialDiagramMeta}
      initialLayout={initialLayout}
      initialLayoutMeta={initialLayoutMeta}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <EditorHeader />
        <section
          aria-label="Keyboard"
          className="hidden rounded bg-panel p-3 lg:block"
        >
          <ModeTabs />
          <Keyboard />
        </section>
        <ShortcutList />
      </div>
      <KeyPanel />
      <JsonPanel />
    </EditorSession>
  );
}
