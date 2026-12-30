import { describe, expect, it } from "vitest";
import { editorSource, nextSession, type Session } from "./editorSource";

const onNew: Session = { url: "new", source: "new", adopted: null, count: 0 };
const saved = nextSession({ ...onNew, adopted: "a" }, "a", "new");

describe("nextSession", () => {
  it("starts afresh when a new diagram gets another layout", () => {
    const withLayout = editorSource({ isNew: "1", layout: "l" });
    expect(nextSession(onNew, withLayout, withLayout).count).toBe(1);
  });

  it("starts afresh when another diagram is opened", () => {
    expect(nextSession(onNew, "a", "a").count).toBe(1);
  });

  it("keeps the editor when saving gives the diagram its URL", () => {
    expect(saved.count).toBe(0);
    // a later server refresh reports the saved diagram too
    expect(nextSession(saved, "a", "a").count).toBe(0);
  });

  it("starts afresh when going back to what was open before saving", () => {
    expect(nextSession(saved, "new", "new").count).toBe(1);
  });

  it("starts afresh when reopening the saved diagram after leaving it", () => {
    const left = nextSession(saved, "b", "b");
    expect(nextSession(left, "a", "a").count).toBe(2);
  });
});
