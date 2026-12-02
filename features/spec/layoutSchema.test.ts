import { describe, expect, it } from "vitest";

import usQwerty from "@/examples/us-qwerty-100.json";
import { makeKey, makeLayout } from "@/test/builders";

import { KeySchema, LayoutSchema } from "./layoutSchema";

const isValid = (value: unknown) => LayoutSchema.safeParse(value).success;

describe("LayoutSchema (F2, F8)", () => {
  it("accepts US QWERTY example", () => {
    expect(isValid(usQwerty)).toBe(true);
  });

  it("rejects no rows", () => {
    expect(isValid(makeLayout([]))).toBe(false);
  });

  it("rejects empty row", () => {
    expect(isValid(makeLayout([[]]))).toBe(false);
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

  it("accepts 20 char label", () => {
    expect(isValid(makeLayout([[makeKey({ label: "l".repeat(20) })]]))).toBe(
      true,
    );
  });

  it("rejects 21 char label", () => {
    expect(isValid(makeLayout([[makeKey({ label: "l".repeat(21) })]]))).toBe(
      false,
    );
  });

  it("rejects zero width", () => {
    expect(isValid(makeLayout([[makeKey({ widthScale: 0 })]]))).toBe(false);
  });

  it("accepts fractional width", () => {
    expect(isValid(makeLayout([[makeKey({ widthScale: 2.25 })]]))).toBe(true);
  });

  // pins R5: key IDs must be unique across the whole layout.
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
