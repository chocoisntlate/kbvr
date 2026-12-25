import * as z from "zod";

const RESERVED_DISPLAY_NAMES = new Set(["kbvr"]);

export const DisplayNameSchema = z
  .string()
  .trim()
  .min(1, "Display name cannot be empty")
  .max(30, "Display name is too long")
  // Sign-in treats anything with an "@" as an email.
  .refine((name) => !name.includes("@"), {
    message: "Display name cannot contain @",
  })
  .refine((name) => !RESERVED_DISPLAY_NAMES.has(name.toLowerCase()), {
    message: "That display name is reserved",
  });

export const PasswordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters");

export const EmailSchema = z
  .string()
  .trim()
  .min(1, "Email is required")
  .email("Enter a valid email address");
