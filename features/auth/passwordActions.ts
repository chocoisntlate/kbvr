"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";
import { createAdminClient } from "@/utils/supabase/admin";
import {
  DisplayNameSchema,
  PasswordSchema,
  EmailSchema,
} from "@/features/account/validation";

const GENERIC_SIGN_IN_ERROR = "Incorrect username or password.";

/*
 * Server Actions redact any *thrown* error's message in production (replaced
 * with a generic digest), even though the rejection still reaches the
 * caller's try/catch — so expected, user-facing failures (bad password,
 * taken username, invalid input) must come back as a normal return value
 * instead of a throw. Only truly unexpected errors should still throw.
 */
export type AuthResult = { ok: true } | { ok: false; error: string };

/*
 * profiles RLS only permits owner reads, so resolving "identifier -> auth
 * email" has to go through the service-role admin client rather than a
 * normal query. Never expose the resolved email to the client — only use it
 * to drive a server-side sign-in/reset call.
 *
 * Usernames cannot contain "@", so an identifier with one is already an email.
 */
async function resolveLoginEmail(identifier: string): Promise<string | null> {
  const name = identifier.trim();
  if (!name || name.includes("@")) return name || null;

  const { data } = await createAdminClient()
    .from("profiles")
    .select("display_name, login_email")
    .ilike("display_name", name.replace(/[\\%_]/g, "\\$&"));
  // PostgREST also treats "*" as a wildcard and it can't be escaped, so
  // compare the names again here.
  const match = data?.find(
    (row) => row.display_name.toLowerCase() === name.toLowerCase(),
  );
  return match?.login_email ?? null;
}

export async function signUpWithPassword({
  username,
  password,
  email,
}: {
  username: string;
  password: string;
  email: string;
}): Promise<AuthResult> {
  const usernameResult = DisplayNameSchema.safeParse(username);
  if (!usernameResult.success) {
    return {
      ok: false,
      error: usernameResult.error.issues[0]?.message ?? "Invalid username.",
    };
  }
  const passwordResult = PasswordSchema.safeParse(password);
  if (!passwordResult.success) {
    return {
      ok: false,
      error: passwordResult.error.issues[0]?.message ?? "Invalid password.",
    };
  }
  const emailResult = EmailSchema.safeParse(email);
  if (!emailResult.success) {
    return {
      ok: false,
      error: emailResult.error.issues[0]?.message ?? "Invalid email.",
    };
  }
  const displayName = usernameResult.data;
  const authEmail = emailResult.data;

  const admin = createAdminClient();
  const { data: created, error: createError } =
    await admin.auth.admin.createUser({
      email: authEmail,
      password,
      email_confirm: true,
      user_metadata: { username: displayName },
    });
  if (createError) {
    return {
      ok: false,
      error: /registered/i.test(createError.message)
        ? "That username is already taken."
        : createError.message,
    };
  }

  const { error: profileError } = await admin.from("profiles").upsert({
    id: created.user.id,
    display_name: displayName,
    login_email: authEmail,
  });
  if (profileError) {
    await admin.auth.admin.deleteUser(created.user.id);
    return {
      ok: false,
      error:
        profileError.code === "23505"
          ? "That username is already taken."
          : profileError.message,
    };
  }

  const supabase = createClient(await cookies());
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email: authEmail,
    password,
  });
  if (signInError) return { ok: false, error: signInError.message };

  revalidatePath("/", "layout");
  redirect("/");
}

export async function signInWithUsername(
  identifier: string,
  password: string,
): Promise<AuthResult> {
  const loginEmail = await resolveLoginEmail(identifier);
  if (!loginEmail) return { ok: false, error: GENERIC_SIGN_IN_ERROR };

  const supabase = createClient(await cookies());
  const { error } = await supabase.auth.signInWithPassword({
    email: loginEmail,
    password,
  });
  if (error) return { ok: false, error: GENERIC_SIGN_IN_ERROR };

  revalidatePath("/", "layout");
  redirect("/");
}

export async function requestPasswordReset(
  identifier: string,
  origin: string,
): Promise<void> {
  const loginEmail = await resolveLoginEmail(identifier);
  if (loginEmail) {
    const supabase = createClient(await cookies());
    await supabase.auth.resetPasswordForEmail(loginEmail, {
      redirectTo: `${origin}/auth/callback?next=/reset-password`,
    });
  }
  // Always resolve the same way regardless of whether the account existed,
  // so this can't be used to enumerate accounts.
}
