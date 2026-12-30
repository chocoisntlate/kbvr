import { buttonClasses } from "@/features/ui/buttonClasses";
import Link from "next/link";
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
      description={post.description}
      ownerDisplayName={post.ownerDisplayName}
      isOfficial={post.isOfficial}
      createdAt={post.createdAt}
      actions={
        <>
          <Link
            href={`/editor?diagram=${post.id}`}
            className={buttonClasses({ tone: "primary" })}
          >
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
