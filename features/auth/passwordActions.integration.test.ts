import { randomUUID } from "node:crypto";

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import {
  adminClient,
  createTestUser,
  deleteTestUser,
  type TestUser,
} from "@/test/integration/supabase";

import { signInWithUsername } from "./passwordActions";

const signInWithPassword = vi.hoisted(() => vi.fn());
vi.mock("next/headers", () => ({ cookies: vi.fn() }));
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/utils/supabase/server", () => ({
  createClient: () => ({ auth: { signInWithPassword } }),
}));

const suffix = randomUUID().slice(0, 6);
const names = [
  `a_b${suffix}`,
  `axb${suffix}`,
  `Jo (x), ${suffix}`,
  `*${suffix}`,
];
let users: TestUser[];

beforeAll(async () => {
  users = await Promise.all(names.map((_, i) => createTestUser(`login-${i}`)));
  const { error } = await adminClient()
    .from("profiles")
    .insert(
      users.map((user, i) => ({
        id: user.id,
        display_name: names[i],
        login_email: user.email,
      })),
    );
  if (error) throw error;
});

afterAll(async () => {
  await Promise.all(users.map(deleteTestUser));
});

/** The email the action hands to Supabase, or null if it found no account. */
async function emailUsedFor(identifier: string) {
  signInWithPassword.mockReset().mockResolvedValue({ error: null });
  await signInWithUsername(identifier, "pw");
  return signInWithPassword.mock.calls[0]?.[0].email ?? null;
}

describe("sign-in identifier", () => {
  it.each(names.map((name, i) => [name, i] as const))(
    "%s resolves to its own account",
    async (name, i) => {
      expect(await emailUsedFor(name)).toBe(users[i].email);
      expect(await emailUsedFor(` ${name.toUpperCase()} `)).toBe(
        users[i].email,
      );
    },
  );

  it("wildcards match nobody", async () => {
    expect(await emailUsedFor(`%${suffix}`)).toBeNull();
    expect(await emailUsedFor(`a*${suffix}`)).toBeNull();
  });

  it("an email is used as is", async () => {
    expect(await emailUsedFor("me@example.test")).toBe("me@example.test");
  });
});
