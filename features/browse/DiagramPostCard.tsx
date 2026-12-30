import { buttonClasses } from "@/features/ui/buttonClasses";
import Link from "next/link";
import { Keyboard } from "lucide-react";
import { PostCard } from "./PostCard";
import { DiagramActions } from "./DiagramActions";
import { DiagramPostSummary } from "@/features/posts/types";

export function DiagramPostCard({
  post,
  isSaved,
}: {
  post: DiagramPostSummary;
  isSaved: boolean;
}) {
  return (
    <PostCard
      name={post.name}
      description={post.description ?? undefined}
      ownerDisplayName={post.ownerDisplayName}
      isOfficial={post.isOfficial}
      createdAt={post.createdAt}
      icon={<Keyboard className="h-4 w-4 text-teal-600 dark:text-teal-400" />}
      stats={[]}
      actions={
        <>
          <Link href={`/editor?diagram=${post.id}`} className={buttonClasses()}>
            View
          </Link>
          <DiagramActions
            diagramId={post.id}
            ownerId={post.ownerId}
            isSaved={isSaved}
          />
        </>
      }
    />
  );
}
