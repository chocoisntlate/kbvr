import { ResetPasswordForm } from "@/features/auth/ResetPasswordForm";
import { PageMain } from "@/features/ui/PageMain";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Reset password",
  robots: { index: false, follow: false },
};

export default function ResetPasswordPage() {
  return (
    <PageMain className="gap-6 *:max-w-sm">
      <h1 className="text-lg font-semibold">Reset your password</h1>
      <ResetPasswordForm />
    </PageMain>
  );
}
