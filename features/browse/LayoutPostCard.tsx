import { PostCard } from "./PostCard";
import { LayoutActions } from "./LayoutActions";
import { LayoutPostSummary } from "@/features/posts/types";

export function LayoutPostCard({
  post,
  isSaved,
  isDefault,
}: {
  post: LayoutPostSummary;
  isSaved: boolean;
  isDefault: boolean;
}) {
  return (
    <PostCard
      name={post.name}
      description={post.description}
      ownerDisplayName={post.ownerDisplayName}
      isOfficial={post.isOfficial}
      createdAt={post.createdAt}
      actions={
        <LayoutActions
          layoutId={post.id}
          ownerId={post.ownerId}
          isSaved={isSaved}
          isDefault={isDefault}
        />
      }
    />
  );
}
