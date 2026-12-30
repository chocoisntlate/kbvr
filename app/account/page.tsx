import { Fragment, Suspense } from "react";
import { getServerAuthContext } from "@/utils/supabase/server";
import { getAccountStats } from "@/features/posts/queries";
import { SignInPrompt } from "@/features/auth/SignInPrompt";
import { DisplayNameForm } from "@/features/account/DisplayNameForm";
import { ExportDataButton } from "@/features/account/ExportDataButton";
import { DeleteAccountDialog } from "@/features/account/DeleteAccountDialog";
import { Section } from "@/features/ui/Section";
import { PageMain } from "@/features/ui/PageMain";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Account",
  robots: { index: false, follow: false },
};

export default function AccountPage() {
  return (
    <PageMain title="Account" className="*:max-w-xl">
      <Suspense fallback={<p className="text-mute">Loading…</p>}>
        <AccountContent />
      </Suspense>
    </PageMain>
  );
}

async function AccountContent() {
  let email: string | null = null;
  let displayName: string | null = null;
  let stats = {
    ownedDiagrams: 0,
    ownedLayouts: 0,
    savedDiagrams: 0,
    savedLayouts: 0,
  };

  const { supabase, user } = await getServerAuthContext();
  if (supabase && user) {
    email = user.email ?? null;
    try {
      // The stats counts don't depend on the profile row, so both resolve in
      // one round trip's worth of latency.
      const [{ data: profile }, accountStats] = await Promise.all([
        supabase
          .from("profiles")
          .select("display_name")
          .eq("id", user.id)
          .maybeSingle(),
        getAccountStats(),
      ]);
      displayName = profile?.display_name ?? null;
      stats = accountStats;
    } catch (err) {
      console.warn("Supabase unavailable, continuing signed out:", err);
    }
  }

  if (!email) {
    return <SignInPrompt message="Sign in to manage your account." />;
  }

  if (!displayName) {
    return <p className="text-mute">Setting up your account…</p>;
  }

  return (
    <>
      <p className="text-mute">
        Signed in as <span className="text-ink">{email}</span>
      </p>
      <DisplayNameForm initialName={displayName} />

      <Section title="Stats">
        <dl className="grid grid-cols-[auto_auto] gap-x-8 gap-y-1">
          {[
            ["Diagrams created", stats.ownedDiagrams],
            ["Layouts created", stats.ownedLayouts],
            ["Diagrams bookmarked", stats.savedDiagrams],
            ["Layouts bookmarked", stats.savedLayouts],
          ].map(([label, count]) => (
            <Fragment key={label}>
              <dt className="text-mute">{label}</dt>
              <dd className="font-semibold">{count}</dd>
            </Fragment>
          ))}
        </dl>
      </Section>

      <Section title="Export">
        <p className="text-mute">
          Download every diagram and layout you own as a single JSON file.
        </p>
        <ExportDataButton />
      </Section>

      <DeleteAccountDialog displayName={displayName} />
    </>
  );
}
