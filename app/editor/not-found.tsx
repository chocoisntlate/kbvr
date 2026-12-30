import { buttonClasses } from "@/features/ui/buttonClasses";
import { Suspense } from "react";
import Link from "next/link";
import { ForgetMissingDiagram } from "@/features/recent/ForgetMissingDiagram";
import { PageMain } from "@/features/ui/PageMain";

export default function EditorNotFound() {
  return (
    <PageMain className="items-center justify-center gap-4 text-center">
      <Suspense>
        <ForgetMissingDiagram />
      </Suspense>
      <h1 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
        Diagram not found
      </h1>
      <p className="max-w-sm text-sm text-neutral-500 dark:text-neutral-400">
        This diagram doesn&apos;t exist, or may have been made private or
        deleted by its owner.
      </p>
      <div className="flex gap-2">
        <Link href="/browse" className={buttonClasses()}>
          Browse diagrams
        </Link>
        <Link href="/editor?new=1" className={buttonClasses()}>
          Start a new diagram
        </Link>
      </div>
    </PageMain>
  );
}
