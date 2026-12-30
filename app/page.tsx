import type { Metadata } from "next";
import { LandingPage } from "@/features/landing/LandingPage";

export const metadata: Metadata = {
  title: "kbvr",
};

export default function Page() {
  return (
    <main className="flex min-h-full flex-col gap-2">
      <LandingPage />
    </main>
  );
}
