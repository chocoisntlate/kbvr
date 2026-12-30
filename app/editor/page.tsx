import { Suspense } from "react";
import { notFound } from "next/navigation";
import { EditorHeader } from "@/features/display/EditorHeader";
import { JsonPanel } from "@/features/display/JsonPanel";
import { Keyboard } from "@/features/keyboard/Keyboard";
import { LayoutMenu } from "@/features/display/LayoutMenu";
import { ModeTabs } from "@/features/keyboard/ModeTabs";
import { EditorSession } from "@/features/keyboard/EditorSession";
import { editorSource } from "@/features/keyboard/editorSource";
import { ShortcutList } from "@/features/search/ShortcutList";
import { KeyPanel } from "@/features/key-panel/KeyPanel";
import { getDiagramById } from "@/features/posts/queries";
import { getLayoutAction } from "@/features/posts/readActions";
import { PostMeta } from "@/features/posts/types";
import { Diagram } from "@/features/spec/diagramSchema";
import type { Metadata } from "next";

type EditorSearchParams = Promise<{
  diagram?: string;
  new?: string;
  layout?: string;
}>;

const EMPTY_DIAGRAM: Diagram = {
  name: "Untitled Diagram",
  shortcuts: [],
};

export async function generateMetadata({
  searchParams,
}: {
  searchParams: EditorSearchParams;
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
  searchParams: EditorSearchParams;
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
  searchParams: EditorSearchParams;
}) {
  const {
    diagram: diagramId,
    new: isNew,
    layout: layoutId,
  } = await searchParams;

  let initialDiagram: Diagram | undefined;
  let initialDiagramMeta: PostMeta | null | undefined;

  if (isNew) {
    initialDiagram = EMPTY_DIAGRAM;
    if (layoutId) {
      const layout = await getLayoutAction(layoutId);
      if (!layout) notFound();
      initialDiagram = { ...EMPTY_DIAGRAM, layouts: [layout] };
    }
  } else if (diagramId) {
    const result = await getDiagramById(diagramId);
    if (!result) notFound();
    initialDiagram = result.post.data;
    initialDiagramMeta = {
      id: result.post.id,
      ownerId: result.post.ownerId,
      ownerDisplayName: result.post.ownerDisplayName,
      isPublic: result.post.isPublic,
      isOfficial: result.post.isOfficial,
      isSavedByMe: result.isSavedByMe,
      updatedAt: result.post.updatedAt,
    };
  }

  return (
    <EditorSession
      source={editorSource({ diagram: diagramId, isNew, layout: layoutId })}
      initialDiagram={initialDiagram}
      initialDiagramMeta={initialDiagramMeta}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <EditorHeader />
        <section
          aria-label="Keyboard"
          className="hidden rounded bg-panel p-3 lg:block"
        >
          <div className="mb-2.5 flex items-start justify-between gap-4">
            <ModeTabs />
            <div className="ml-auto">
              <LayoutMenu />
            </div>
          </div>
          <Keyboard />
        </section>
        <ShortcutList />
      </div>
      <KeyPanel />
      <JsonPanel />
    </EditorSession>
  );
}
