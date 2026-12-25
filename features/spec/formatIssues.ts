import type { ZodError } from "zod";

/** One line a user can act on, e.g. "shortcuts.0.keys: Too small". */
export function formatIssues(error: ZodError): string {
  return error.issues
    .map((i) => `${i.path.join(".") || "(root)"}: ${i.message}`)
    .join("; ");
}
