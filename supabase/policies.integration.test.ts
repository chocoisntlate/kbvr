import { randomUUID } from "node:crypto";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { makeDiagram, makeLayout } from "@/test/builders";
import {
  adminClient,
  anonClient,
  createTestUser,
  deleteTestUser,
  seedDiagrams,
  seedLayouts,
  type SeededPosts,
  type TestUser,
} from "@/test/integration/supabase";

/*
 * Policy coverage (S2): one allow and one deny check for each of the 13 RLS
 * policies left after supabase/migrations/0009_query_performance.sql, run
 * directly against the tables as user A, user B and an anonymous visitor.
 */

let userA: TestUser;
let userB: TestUser;
let diagramsA: SeededPosts;
let layoutsA: SeededPosts;
let displayNameB: string;

beforeAll(async () => {
  [userA, userB] = await Promise.all([
    createTestUser("policy-a"),
    createTestUser("policy-b"),
  ]);
  [diagramsA, layoutsA] = await Promise.all([
    seedDiagrams(userA),
    seedLayouts(userA),
  ]);

  displayNameB = `b-${randomUUID().slice(0, 8)}`;
  const { error } = await adminClient()
    .from("profiles")
    .insert({ id: userB.id, display_name: displayNameB });
  if (error) throw error;
});

afterAll(async () => {
  await Promise.all([deleteTestUser(userA), deleteTestUser(userB)]);
});

type Check = () => Promise<void>;
type PolicyCase = { policy: string; allow: Check; deny: Check };

async function existsInTable(table: string, id: string) {
  const { data, error } = await adminClient()
    .from(table)
    .select("id")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data !== null;
}

/** The five policies that 0009 defines identically for diagrams and layouts. */
function postPolicies(
  table: "diagrams" | "layouts",
  label: "diagrams" | "layouts",
  posts: () => SeededPosts,
  makeData: () => unknown,
): PolicyCase[] {
  return [
    {
      policy: `Public ${label} are visible`,
      allow: async () => {
        const { data } = await anonClient()
          .from(table)
          .select("id")
          .eq("id", posts().publicId);
        expect(data).toHaveLength(1);
      },
      deny: async () => {
        const { data } = await anonClient()
          .from(table)
          .select("id")
          .eq("id", posts().privateId);
        expect(data).toHaveLength(0);
      },
    },
    {
      policy: `Own ${label} are visible`,
      allow: async () => {
        const { data } = await userA.client
          .from(table)
          .select("id")
          .eq("id", posts().privateId);
        expect(data).toHaveLength(1);
      },
      deny: async () => {
        const { data } = await userB.client
          .from(table)
          .select("id")
          .eq("id", posts().privateId);
        expect(data).toHaveLength(0);
      },
    },
    {
      policy: `Users insert their own ${label}`,
      allow: async () => {
        const { error } = await userA.client
          .from(table)
          .insert({ owner_id: userA.id, data: makeData(), is_public: false });
        expect(error).toBeNull();
      },
      deny: async () => {
        const { error } = await userA.client
          .from(table)
          .insert({ owner_id: userB.id, data: makeData(), is_public: false });
        expect(error?.code).toBe("42501");
      },
    },
    {
      policy: `Users update their own ${label}`,
      allow: async () => {
        const { data, error } = await userA.client
          .from(table)
          .update({ updated_at: new Date().toISOString() })
          .eq("id", posts().privateId)
          .select("id");
        expect(error).toBeNull();
        expect(data).toHaveLength(1);
      },
      deny: async () => {
        const { data } = await userB.client
          .from(table)
          .update({ is_public: false })
          .eq("id", posts().publicId)
          .select("id");
        expect(data ?? []).toHaveLength(0);

        const { data: row } = await adminClient()
          .from(table)
          .select("is_public")
          .eq("id", posts().publicId)
          .single();
        expect(row!.is_public).toBe(true);
      },
    },
    {
      policy: `Users delete their own ${label}`,
      allow: async () => {
        const { data: scratch, error: seedError } = await adminClient()
          .from(table)
          .insert({ owner_id: userA.id, data: makeData(), is_public: false })
          .select("id")
          .single();
        if (seedError) throw seedError;

        const { error } = await userA.client
          .from(table)
          .delete()
          .eq("id", scratch.id);
        expect(error).toBeNull();
        expect(await existsInTable(table, scratch.id)).toBe(false);
      },
      deny: async () => {
        await userB.client.from(table).delete().eq("id", posts().publicId);
        expect(await existsInTable(table, posts().publicId)).toBe(true);
      },
    },
  ];
}

/** "Users manage their own saved diagrams/layouts" (for all, on user_id). */
function savedPolicy(
  table: "saved_diagrams" | "saved_layouts",
  idColumn: "diagram_id" | "layout_id",
  label: "diagrams" | "layouts",
  posts: () => SeededPosts,
): PolicyCase {
  return {
    policy: `Users manage their own saved ${label}`,
    allow: async () => {
      const { error } = await userB.client
        .from(table)
        .insert({ user_id: userB.id, [idColumn]: posts().publicId });
      expect(error).toBeNull();

      await userB.client
        .from(table)
        .delete()
        .eq("user_id", userB.id)
        .eq(idColumn, posts().publicId);
    },
    deny: async () => {
      const { error } = await userB.client
        .from(table)
        .insert({ user_id: userA.id, [idColumn]: posts().publicId });
      expect(error?.code).toBe("42501");
    },
  };
}

const policies: PolicyCase[] = [
  ...postPolicies("diagrams", "diagrams", () => diagramsA, makeDiagram),
  ...postPolicies("layouts", "layouts", () => layoutsA, makeLayout),
  savedPolicy("saved_diagrams", "diagram_id", "diagrams", () => diagramsA),
  savedPolicy("saved_layouts", "layout_id", "layouts", () => layoutsA),
  {
    policy: "Users manage their own profile",
    allow: async () => {
      const { error } = await userA.client
        .from("profiles")
        .upsert({
          id: userA.id,
          display_name: `a-${randomUUID().slice(0, 8)}`,
        });
      expect(error).toBeNull();

      const { data } = await userA.client
        .from("profiles")
        .select("id")
        .eq("id", userA.id);
      expect(data).toHaveLength(1);
    },
    deny: async () => {
      const { data } = await userA.client
        .from("profiles")
        .update({ display_name: "hijacked" })
        .eq("id", userB.id)
        .select("id");
      expect(data ?? []).toHaveLength(0);

      const { data: row } = await adminClient()
        .from("profiles")
        .select("display_name")
        .eq("id", userB.id)
        .single();
      expect(row!.display_name).toBe(displayNameB);
    },
  },
];

describe("policy coverage (S2)", () => {
  it("covers all 13 policies", () => {
    expect(policies).toHaveLength(13);
  });

  describe.each(policies)("$policy", ({ allow, deny }) => {
    it("allow", allow);
    it("deny", deny);
  });
});
