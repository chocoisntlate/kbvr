import { ResetPasswordForm } from "@/features/auth/ResetPasswordForm";
import { PageMain } from "@/features/ui/PageMain";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Reset password",
  robots: { index: false, follow: false },
};

export default function ResetPasswordPage() {
  return (
    <PageMain title="Reset your password">
      <ResetPasswordForm />
    </PageMain>
  );
}
