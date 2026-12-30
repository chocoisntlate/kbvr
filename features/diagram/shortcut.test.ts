import { describe, expect, it } from "vitest";

import {
  makeEditable,
  makeKey,
  makeLayout,
  makeShortcut,
} from "@/test/builders";
import type { Shortcut } from "../spec/diagramSchema";

import {
  EditableShortcut,
  FieldErrors,
  getKeyLabels,
  toEditable,
  validateShortcut,
} from "./shortcut";

const labels = getKeyLabels(
  makeLayout([
    [
      makeKey({ id: "ctrl-left", label: "Ctrl" }),
      makeKey({ id: "shift-left", label: "Shift" }),
      makeKey({ id: "shift-right", label: "Shift" }),
      makeKey({ id: "num", label: "Num Lock" }),
      makeKey({ id: "plus", label: "+" }),
      makeKey({ id: "t", label: "T" }),
    ],
  ]),
);

function validate(
  overrides: Partial<EditableShortcut>,
  others: Shortcut[] = [],
) {
  const result = validateShortcut(
    makeEditable({ lastKey: "t", ...overrides }),
    labels,
    others,
  );
  const errors: FieldErrors = result.success ? {} : result.errors;
  return { data: result.success ? result.data : undefined, errors };
}

describe("keys", () => {
  it.each([
    ["", ["t"]],
    ["Ctrl", ["ctrl-left", "t"]],
    ["ctrl shift", ["ctrl-left", "shift-left", "t"]],
    ["Ctrl+Shift", ["ctrl-left", "shift-left", "t"]],
    ["shift-right", ["shift-right", "t"]],
    ["Ctrl + Num Lock", ["ctrl-left", "num", "t"]],
    ["Ctrl + +", ["ctrl-left", "plus", "t"]],
  ])("reads %j held before the last key", (heldKeys, expected) => {
    expect(validate({ heldKeys }).data?.keys).toEqual(expected);
  });

  it.each([
    ["Hyper", 'no key called "Hyper"'],
    ["Ctrl + T", "already the last key"],
    ["Ctrl + Ctrl", "listed twice"],
    ["Ctrl + Shift + shift-right + num + +", "at most 4"],
  ])("rejects %j", (heldKeys, message) => {
    expect(validate({ heldKeys }).errors.keys).toContain(message);
  });

  it("writes key IDs and reads them back", () => {
    const keys = ["ctrl-left", "shift-right", "num", "plus"];
    const editable = toEditable(makeShortcut({ keys }));
    expect(editable).toMatchObject({
      heldKeys: "ctrl-left + shift-right + num",
      lastKey: "plus",
    });
    expect(validate(editable).data?.keys).toEqual(keys);
  });
});

describe("duplicates", () => {
  const other = makeShortcut({
    keys: ["ctrl-left", "shift-left", "t"],
    mode: "normal",
  });

  it("rejects the same keys in another order", () => {
    const { errors } = validate({ heldKeys: "Shift + Ctrl", mode: "normal" }, [
      other,
    ]);
    expect(errors.keys).toBeDefined();
  });

  it("allows the same keys in another mode", () => {
    expect(validate({ heldKeys: "Shift + Ctrl" }, [other]).data).toBeDefined();
  });
});

it("rejects an empty description", () => {
  expect(
    validate({ description: "\n  \n\n" }).errors.description,
  ).toBeDefined();
});

it("drops an empty mode", () => {
  const { data } = validate({ mode: "" });
  expect(data).toBeDefined();
  expect(data?.mode).toBeUndefined();
});
