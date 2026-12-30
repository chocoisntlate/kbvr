import { buttonClasses } from "@/features/ui/buttonClasses";
import { Suspense } from "react";
import Link from "next/link";
import { ForgetMissingDiagram } from "@/features/recent/ForgetMissingDiagram";
import { PageMain } from "@/features/ui/PageMain";

export default function EditorNotFound() {
  return (
    <PageMain title="Not found">
      <Suspense>
        <ForgetMissingDiagram />
      </Suspense>
      <p className="text-mute">
        This diagram or layout doesn&apos;t exist, or may have been made private
        or deleted by its owner.
      </p>
      <div className="flex flex-wrap gap-1.5">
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
