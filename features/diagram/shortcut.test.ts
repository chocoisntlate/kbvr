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
    makeEditable({ keys: "T", ...overrides }),
    labels,
    others,
  );
  const errors: FieldErrors = result.success ? {} : result.errors;
  return { data: result.success ? result.data : undefined, errors };
}

describe("keys", () => {
  it.each([
    ["Ctrl + T", ["ctrl-left", "t"]],
    ["ctrl t", ["ctrl-left", "t"]],
    ["Ctrl+T", ["ctrl-left", "t"]],
    ["shift-right + t", ["shift-right", "t"]],
    ["Ctrl + Num Lock", ["ctrl-left", "num"]],
    ["Ctrl + +", ["ctrl-left", "plus"]],
  ])("reads %s", (keys, expected) => {
    expect(validate({ keys }).data?.keys).toEqual(expected);
  });

  it.each([
    "",
    "Hyper + T",
    "T + T",
    "Ctrl + Shift + shift-right + num + + + T",
  ])("rejects %j", (keys) => {
    expect(validate({ keys }).errors.keys).toBeDefined();
  });

  it("reads back what it writes, also for keys that share a label", () => {
    const keys = ["ctrl-left", "shift-right", "num", "plus"];
    const editable = toEditable(makeShortcut({ keys }), labels);
    expect(editable.keys).toBe("Ctrl + shift-right + Num Lock + +");
    expect(validate(editable).data?.keys).toEqual(keys);
  });
});

describe("duplicates", () => {
  const other = makeShortcut({
    keys: ["ctrl-left", "shift-left", "t"],
    mode: "normal",
  });

  it("rejects the same keys in another order", () => {
    const { errors } = validate({ keys: "Shift + Ctrl + T", mode: "normal" }, [
      other,
    ]);
    expect(errors.keys).toBeDefined();
  });

  it("allows the same keys in another mode", () => {
    expect(validate({ keys: "Shift + Ctrl + T" }, [other]).data).toBeDefined();
  });
});

it("rejects an empty description", () => {
  expect(
    validate({ description: "\n  \n\n" }).errors.description,
  ).toBeDefined();
});

it("splits tags and drops empty fields", () => {
  expect(validate({ tags: "tab,, google chrome " }).data?.tags).toEqual([
    "tab",
    "google chrome",
  ]);
  const { data } = validate({ tags: "", mode: "" });
  expect(data?.tags).toBeUndefined();
  expect(data?.mode).toBeUndefined();
});
