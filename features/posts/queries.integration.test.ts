import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import {
  anonClient,
  authContextFor,
  createTestUser,
  deleteTestUser,
  seedDiagrams,
  type TestUser,
} from "@/test/integration/supabase";
import { getServerAuthContext } from "@/utils/supabase/server";

import { getOwnedPostData } from "./queries";

vi.mock("@/utils/supabase/server", () => ({ getServerAuthContext: vi.fn() }));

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
