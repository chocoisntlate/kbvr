import Link from "next/link";
import { buttonClasses } from "@/features/ui/buttonClasses";

export function SignInPrompt({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-start gap-3">
      <p className="text-mute">{message}</p>
      <Link href="/login" className={buttonClasses({ tone: "primary" })}>
        Sign in
      </Link>
    </div>
  );
}
