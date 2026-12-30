import { Suspense } from "react";
import { getServerAuthContext } from "@/utils/supabase/server";
import { getLibraryDataAction } from "@/features/posts/readActions";
import { SignInPrompt } from "@/features/auth/SignInPrompt";
import { LibraryList } from "@/features/library/LibraryList";
import { PageMain } from "@/features/ui/PageMain";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Library",
  robots: { index: false, follow: false },
};

export default function LibraryPage() {
  return (
    <PageMain title="My Library">
      <Suspense fallback={<p className="text-mute">Loading…</p>}>
        <LibraryServerContent />
      </Suspense>
    </PageMain>
  );
}

async function LibraryServerContent() {
  const { user } = await getServerAuthContext();

  if (!user) {
    return (
      <SignInPrompt message="Sign in to see your own and bookmarked diagrams and layouts." />
    );
  }

  const libraryData = await getLibraryDataAction();

  return <LibraryList {...libraryData} />;
}
