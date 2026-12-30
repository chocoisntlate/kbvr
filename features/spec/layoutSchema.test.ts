import { describe, expect, it } from "vitest";

import usQwerty from "@/examples/us-qwerty-100.json";
import { makeKey, makeLayout } from "@/test/builders";

import { KeySchema, LayoutSchema } from "./layoutSchema";

const isValid = (value: unknown) => LayoutSchema.safeParse(value).success;

describe("LayoutSchema", () => {
  it("accepts US QWERTY example", () => {
    expect(isValid(usQwerty)).toBe(true);
  });

  it("accepts unlabelled spacer", () => {
    expect(
      isValid(makeLayout([[makeKey(), makeKey({ id: null, label: "" })]])),
    ).toBe(true);
  });

  it("rejects unlabelled key", () => {
    const result = KeySchema.safeParse({ id: "a", label: "" });
    expect(result.success).toBe(false);
    expect(result.error?.issues.map((issue) => issue.path.at(-1))).toContain(
      "label",
    );
  });

  // Key IDs must be unique across the whole layout.
  it("rejects duplicate key IDs", () => {
    expect(
      isValid(
        makeLayout([
          [makeKey({ id: "a" })],
          [makeKey({ id: "a", label: "B" })],
        ]),
      ),
    ).toBe(false);
  });
});
