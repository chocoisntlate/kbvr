import { LoginPageContent } from "@/features/auth/LoginPageContent";
import { PageMain } from "@/features/ui/PageMain";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <PageMain title="Sign in">
      <LoginPageContent />
    </PageMain>
  );
}
