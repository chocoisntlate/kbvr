import { describe, expect, it } from "vitest";
import { parseRecent, withRecent } from "./recentDiagrams";

const recent = (id: string) => ({ id, name: id, shortcutCount: 1 });

describe("withRecent", () => {
  it("moves a reopened diagram to the front instead of listing it twice", () => {
    const list = withRecent([recent("a"), recent("b")], {
      ...recent("b"),
      name: "renamed",
    });
    expect(list.map(({ name }) => name)).toEqual(["renamed", "a"]);
  });

  it("drops the oldest diagram past the limit", () => {
    const list = ["a", "b", "c", "d", "e", "f"].reduce(
      (acc, id) => withRecent(acc, recent(id)),
      parseRecent(null),
    );
    expect(list.map(({ id }) => id)).toEqual(["f", "e", "d", "c", "b"]);
  });
});

describe("parseRecent", () => {
  it.each(["{broken", '{"id":"a"}', '[{"id":1}]'])(
    "treats unreadable storage as empty: %s",
    (raw) => expect(parseRecent(raw)).toEqual([]),
  );
});
