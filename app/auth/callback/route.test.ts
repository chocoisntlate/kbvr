import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";

import { GET } from "./route";

const { revokeUnprovenPassword, signOut } = vi.hoisted(() => ({
  revokeUnprovenPassword: vi.fn(),
  signOut: vi.fn(),
}));
vi.mock("@/features/auth/revokeUnprovenPassword", () => ({
  revokeUnprovenPassword,
}));
vi.mock("next/headers", () => ({ cookies: vi.fn() }));
vi.mock("@/utils/supabase/server", () => ({
  createClient: () => ({
    auth: { exchangeCodeForSession: async () => ({ error: null }), signOut },
  }),
}));

describe("auth callback redirect", () => {
  it.each([
    ["/reset-password", "https://kbvr.dev/reset-password"],
    ["https://evil.example/x", "https://kbvr.dev/"],
    ["//evil.example", "https://kbvr.dev/"],
    ["/\\evil.example", "https://kbvr.dev/"],
  ])("next=%s goes to %s", async (next, expected) => {
    const url = new URL("https://kbvr.dev/auth/callback?code=c");
    url.searchParams.set("next", next);
    const response = await GET(new NextRequest(url));
    expect(response.headers.get("location")).toBe(expected);
  });

  it("drops the session if the old password can't be revoked", async () => {
    revokeUnprovenPassword.mockRejectedValueOnce(new Error("down"));
    vi.spyOn(console, "error").mockImplementationOnce(() => {});
    const response = await GET(
      new NextRequest("https://kbvr.dev/auth/callback?code=c"),
    );
    expect(response.headers.get("location")).toBe("https://kbvr.dev/login");
    expect(signOut).toHaveBeenCalled();
  });
});
