import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/utils/supabase/server";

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
      return NextResponse.redirect(target);
    }
  }

  // Also reached when an email link is opened in another browser: the address
  // is confirmed by then, so signing in is the next step.
  return NextResponse.redirect(new URL("/login", request.url));
}
