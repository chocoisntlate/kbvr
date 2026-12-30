import { describe, expect, it } from "vitest";

import { DisplayNameSchema } from "./validation";

describe("account validation", () => {
  it("rejects blank name", () => {
    expect(DisplayNameSchema.safeParse("   ").success).toBe(false);
  });

  it.each(["KBVR", " kbvr "])("rejects reserved name %j", (name) => {
    const result = DisplayNameSchema.safeParse(name);
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toContain("reserved");
  });

  it("rejects @ in name", () => {
    expect(DisplayNameSchema.safeParse("me@example.com").success).toBe(false);
  });
});
