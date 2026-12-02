import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { makeDiagram, makeShortcut } from "@/test/builders";
import {
  adminClient,
  anonClient,
  authContextFor,
  createTestUser,
  deleteTestUser,
  seedDiagrams,
  type SeededPosts,
  type TestUser,
} from "@/test/integration/supabase";
import { getServerAuthContext } from "@/utils/supabase/server";

import {
  deleteDiagram,
  removeSavedDiagram,
  saveDiagramReference,
  saveNewDiagram,
  updateDiagram,
} from "./actions";

// Server actions read the session from Next's request cookies. Outside Next,
// hand them a client that is already signed in as the acting user; every
// query after that runs for real against Postgres and RLS.
vi.mock("@/utils/supabase/server", () => ({
  getServerAuthContext: vi.fn(),
  createClient: vi.fn(),
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

function actAs(user: TestUser) {
  vi.mocked(getServerAuthContext).mockResolvedValue(authContextFor(user));
}

let userA: TestUser;
let userB: TestUser;
let postsA: SeededPosts;

beforeAll(async () => {
  [userA, userB] = await Promise.all([
    createTestUser("user-a"),
    createTestUser("user-b"),
  ]);
  postsA = await seedDiagrams(userA);
});

afterAll(async () => {
  await Promise.all([deleteTestUser(userA), deleteTestUser(userB)]);
});

async function readDiagram(id: string) {
  const { data, error } = await adminClient()
    .from("diagrams")
    .select("owner_id, data, save_count")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data;
}

async function countOwnedBy(user: TestUser) {
  const { count, error } = await adminClient()
    .from("diagrams")
    .select("*", { count: "exact", head: true })
    .eq("owner_id", user.id);
  if (error) throw error;
  return count;
}

describe("diagram server actions (I1, I2, S2)", () => {
  it("owner creates diagram", async () => {
    actAs(userA);
    const meta = await saveNewDiagram(makeDiagram({ name: "Created" }), true);

    const row = await readDiagram(meta.id);
    expect(row).not.toBeNull();
    expect(row!.owner_id).toBe(userA.id);
  });

  it("invalid diagram not stored", async () => {
    actAs(userA);
    const before = await countOwnedBy(userA);
    const sixKeys = makeDiagram({
      shortcuts: [makeShortcut({ keys: ["a", "b", "c", "d", "e", "f"] })],
    });

    await expect(saveNewDiagram(sixKeys, true)).rejects.toThrow();
    expect(await countOwnedBy(userA)).toBe(before);
  });

  // pins R7: a blocked update must be reported, not silently succeed.
  it("non-owner update blocked", async () => {
    actAs(userB);
    const outcome = await updateDiagram(
      postsA.publicId,
      makeDiagram({ name: "Hijacked" }),
    ).then(
      () => null,
      (err: unknown) => err,
    );

    const row = await readDiagram(postsA.publicId);
    expect(row!.data.name).toBe("Public");
    expect(outcome, "expected updateDiagram to report an error").not.toBeNull();
  });

  it("non-owner delete blocked", async () => {
    actAs(userB);
    await deleteDiagram(postsA.publicId).catch(() => {});

    expect(await readDiagram(postsA.publicId)).not.toBeNull();
  });

  it("private hidden from others", async () => {
    const { data, error } = await userB.client
      .from("diagrams")
      .select("id")
      .eq("id", postsA.privateId);

    expect(error).toBeNull();
    expect(data).toHaveLength(0);
  });

  it("public visible to anonymous", async () => {
    const { data, error } = await anonClient()
      .from("diagrams")
      .select("id")
      .eq("is_public", true);

    expect(error).toBeNull();
    expect(data!.map((row) => row.id)).toContain(postsA.publicId);
  });

  it("anonymous insert denied", async () => {
    const { error } = await anonClient()
      .from("diagrams")
      .insert({ owner_id: userA.id, data: makeDiagram(), is_public: true });

    expect(error?.code).toBe("42501");
  });

  it("save count up and down", async () => {
    const original = (await readDiagram(postsA.publicId))!.save_count;

    actAs(userB);
    await saveDiagramReference(postsA.publicId);
    expect((await readDiagram(postsA.publicId))!.save_count).toBe(original + 1);

    await removeSavedDiagram(postsA.publicId);
    expect((await readDiagram(postsA.publicId))!.save_count).toBe(original);
  });

  it("cannot save own post", async () => {
    actAs(userA);
    await expect(saveDiagramReference(postsA.publicId)).rejects.toThrow(
      "You already own this.",
    );
  });
});
