import { randomUUID } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createAdminClient } from "@/utils/supabase/admin";

/*
 * Sign-up doesn't confirm emails, so a password account may have been created
 * by someone who doesn't own its address, and Supabase links a later Google
 * sign-in to that same account. Call this once a sign-in has proven ownership
 * (Google or an email link): the first time, it replaces the password, which
 * also ends every other session. The owner can set a new one by email.
 *
 * The marker is in app_metadata, which users can't write. An account without
 * it counts as unproven, which covers accounts made before this existed.
 */
export async function revokeUnprovenPassword(supabase: SupabaseClient) {
  const { data, error } = await supabase.auth.getUser();
  if (error) throw error;
  const { id, app_metadata } = data.user;
  if (app_metadata.email_proven || !app_metadata.providers?.includes("email")) {
    return;
  }

  // Through the caller's own session: the admin API would end that one too.
  const { error: passwordError } = await supabase.auth.updateUser({
    password: `${randomUUID()}Aa1!`,
  });
  if (passwordError) throw passwordError;

  const { error: markError } =
    await createAdminClient().auth.admin.updateUserById(id, {
      app_metadata: { email_proven: true },
    });
  if (markError) throw markError;
}
