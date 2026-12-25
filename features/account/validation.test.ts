import { describe, expect, it } from "vitest";

import { DisplayNameSchema, EmailSchema, PasswordSchema } from "./validation";

describe("account validation (F7)", () => {
  it("rejects blank name", () => {
    expect(DisplayNameSchema.safeParse("   ").success).toBe(false);
  });

  it("accepts 30 char name", () => {
    expect(DisplayNameSchema.safeParse("n".repeat(30)).success).toBe(true);
  });

  it("rejects 31 char name", () => {
    expect(DisplayNameSchema.safeParse("n".repeat(31)).success).toBe(false);
  });

  it.each(["KBVR", " kbvr "])("rejects reserved name %j", (name) => {
    const result = DisplayNameSchema.safeParse(name);
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toContain("reserved");
  });

  it("rejects @ in name", () => {
    expect(DisplayNameSchema.safeParse("me@example.com").success).toBe(false);
  });

  it("password lengths", () => {
    expect(PasswordSchema.safeParse("p".repeat(7)).success).toBe(false);
    expect(PasswordSchema.safeParse("p".repeat(8)).success).toBe(true);
  });

  it.each(["", "not-an-email"])("email format %j", (email) => {
    const result = EmailSchema.safeParse(email);
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBeTruthy();
  });
});
