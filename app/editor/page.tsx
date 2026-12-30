import { Suspense } from "react";
import { notFound } from "next/navigation";
import ButtonsBar from "@/features/display/ButtonsBar";
import { KeyboardPanel } from "@/features/display/InfoDisplay";
import SpecEditor from "@/features/display/SpecEditor";
import { Keyboard } from "@/features/keyboard/Keyboard";
import { EditorSession } from "@/features/keyboard/EditorSession";
import SearchBar from "@/features/search/SearchBar";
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
  if (isNew) return {};
  if (!diagramId) return {};

  const result = await getDiagramById(diagramId);
  if (!result) return {};

  const { name, description } = result.post.data;
  return {
    title: name,
    description,
    openGraph: { title: name, description },
  };
}

export default function EditorPage({
  searchParams,
}: {
  searchParams: Promise<{ diagram?: string; new?: string }>;
}) {
  return (
    <main className="px-4 lg:px-8 xl:px-12 2xl:px-16 py-2 flex flex-col items-center gap-4 min-h-full rounded bg-panel">
      <Suspense
        fallback={
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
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
      <KeyboardPanel />
      <div className="flex flex-col gap-2 w-full max-w-[1600px]">
        <ButtonsBar />
        <div className="flex flex-col lg:flex-row items-stretch gap-4 w-full">
          <div className="hidden min-w-0 flex-1 lg:block">
            <Keyboard />
          </div>
          <SearchBar />
        </div>
        <SpecEditor />
      </div>
    </EditorSession>
  );
}
