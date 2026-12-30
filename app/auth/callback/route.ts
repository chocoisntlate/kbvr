import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { revokeUnprovenPassword } from "@/features/auth/revokeUnprovenPassword";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  // Only ever continue within this site.
  const next = new URL(
    request.nextUrl.searchParams.get("next") ?? "/",
    request.url,
  );
  const target =
    next.origin === new URL(request.url).origin
      ? next
      : new URL("/", request.url);

  if (code) {
    const supabase = createClient(await cookies());
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      try {
        await revokeUnprovenPassword(supabase);
        return NextResponse.redirect(target);
      } catch (err) {
        // Don't leave the owner sharing the account; signing in again retries.
        console.error(err);
        await supabase.auth.signOut({ scope: "local" });
      }
    }
  }

  return NextResponse.redirect(new URL("/login", request.url));
}
