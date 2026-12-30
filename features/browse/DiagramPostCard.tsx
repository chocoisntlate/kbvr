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
      href={`/editor?diagram=${post.id}`}
      description={post.description}
      ownerDisplayName={post.ownerDisplayName}
      isOfficial={post.isOfficial}
      createdAt={post.createdAt}
      actions={
        <DiagramActions
          diagramId={post.id}
          ownerId={post.ownerId}
          isSaved={isSaved}
        />
      }
    />
  );
}
