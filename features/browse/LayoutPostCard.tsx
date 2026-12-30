import { PostCard } from "./PostCard";
import { LayoutActions } from "./LayoutActions";
import { LayoutPostSummary } from "@/features/posts/types";

export function LayoutPostCard({
  post,
  isSaved,
}: {
  post: LayoutPostSummary;
  isSaved: boolean;
}) {
  return (
    <PostCard
      name={post.name}
      href={`/editor?new=1&layout=${post.id}`}
      description={post.description}
      ownerDisplayName={post.ownerDisplayName}
      isOfficial={post.isOfficial}
      createdAt={post.createdAt}
      actions={
        <LayoutActions
          layoutId={post.id}
          ownerId={post.ownerId}
          isSaved={isSaved}
        />
      }
    />
  );
}
