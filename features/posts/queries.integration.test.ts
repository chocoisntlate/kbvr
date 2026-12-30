import { randomUUID } from "node:crypto";

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import {
  adminClient,
  anonClient,
  authContextFor,
  createTestUser,
  deleteTestUser,
  seedDiagrams,
  type TestUser,
} from "@/test/integration/supabase";
import { getServerAuthContext } from "@/utils/supabase/server";

import {
  getOwnedPostData,
  getPublicDiagramUrlData,
  getPublicPostsByDisplayName,
} from "./queries";

vi.mock("@/utils/supabase/server", () => ({ getServerAuthContext: vi.fn() }));
vi.mock("@/utils/supabase/config", () => ({
  isSupabaseConfigured: () => true,
}));

let user: TestUser;

beforeAll(async () => {
  user = await createTestUser("queries");
  await seedDiagrams(user);
});

afterAll(() => deleteTestUser(user));

describe("export data", () => {
  it("returns every owned post", async () => {
    vi.mocked(getServerAuthContext).mockResolvedValue(authContextFor(user));
    const data = await getOwnedPostData<{ name: string }>("diagrams");
    expect(data.map((d) => d.name).sort()).toEqual(["Private", "Public"]);
  });

  it("fails instead of returning an empty export", async () => {
    const context = authContextFor(user);
    const broken = anonClient();
    vi.spyOn(broken, "from").mockImplementation(() =>
      anonClient()
        .schema("missing" as "public")
        .from("diagrams"),
    );
    vi.mocked(getServerAuthContext).mockResolvedValue({
      ...context,
      supabase: broken,
    });
    await expect(getOwnedPostData("diagrams")).rejects.toBeTruthy();
  });
});

describe("sitemap", () => {
  it("lists public diagrams but not private ones", async () => {
    const { data, error } = await adminClient()
      .from("diagrams")
      .select("id, is_public")
      .eq("owner_id", user.id);
    if (error) throw error;

    const listed = (await getPublicDiagramUrlData()).map(({ id }) => id);
    for (const { id, is_public } of data) {
      expect(listed.includes(id)).toBe(is_public);
    }
  });
});

describe("public profile", () => {
  it("shows only that author's public posts", async () => {
    const suffix = randomUUID().slice(0, 6);
    const { error } = await adminClient()
      .from("profiles")
      .insert({ id: user.id, display_name: `axb${suffix}` });
    if (error) throw error;
    vi.mocked(getServerAuthContext).mockResolvedValue({
      supabase: anonClient(),
      user: null,
    });

    const own = await getPublicPostsByDisplayName(`axb${suffix}`);
    expect(own?.diagrams.map((d) => d.name)).toEqual(["Public"]);
    for (const name of [`a_b${suffix}`, `%${suffix}`, "%"]) {
      expect(await getPublicPostsByDisplayName(name)).toBeNull();
    }
  });
});
