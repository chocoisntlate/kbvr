import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";

import { GET } from "./route";

vi.mock("next/headers", () => ({ cookies: vi.fn() }));
vi.mock("@/utils/supabase/server", () => ({
  createClient: () => ({
    auth: { exchangeCodeForSession: async () => ({ error: null }) },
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
});
